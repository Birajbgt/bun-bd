import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrPassengerEntity } from '@/pnr-passenger/pnr-passenger.entity';
import { PnrTaxEntity } from '@/pnr-tax/pnr-tax.entity';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';
import { PnrBaggageDetailEntity } from '@/pnr-baggage/pnr-baggage.entity';
import { PnrContactDetailEntity } from '@/pnr-contact-person/pnr-contact-person.entity';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { UserRole } from '@/common/enum/user.enum';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { FlightDetailDto } from '@/pnr/dtos/pnr-response.dto';
import { PnrPriceEntity } from '@/pnr-price/pnr-price.entity';

@Injectable()
export class PnrRepository {
    private readonly logger = new Logger(PnrRepository.name);
    constructor(private readonly dataSource: DataSource) {}

    async createPnrFromSabreResponse(response: any, input: CreatePnrInput): Promise<PnrEntity> {
        const queryRunner = this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const pnrRepo = queryRunner.manager.getRepository(PnrEntity);
            const passengerRepo = queryRunner.manager.getRepository(PnrPassengerEntity);
            const contactRepo = queryRunner.manager.getRepository(PnrContactDetailEntity);
            const taxRepo = queryRunner.manager.getRepository(PnrTaxEntity);
            const flightRepo = queryRunner.manager.getRepository(PnrFlightDetailEntity);
            const baggageRepo = queryRunner.manager.getRepository(PnrBaggageDetailEntity);
            const priceRepo = queryRunner.manager.getRepository(PnrPriceEntity);

            const pnr = pnrRepo.create({
                bookedByType: UserRole.USER,
                bookedById: 'tyuijh34546554832',
                isPaid: false,
                status: PnrStatus.ACTIVE,
                pnrNumber: response?.pnrId || 'ABCPDF',
            });
            const savedPnr = await pnrRepo.save(pnr);

            const passengerData = input.passengers.map((p) => ({
                pnrId: savedPnr.id,
                firstName: p.firstName,
                middleName: p.middleName,
                lastName: p.lastName,
                passengerType: p.passengerType,
                gender: p.gender,
                dateOfBirth: new Date(p.dob).getTime(),
                nationality: p.nationality,
                passportNumber: p.passportNumber,
                passportExpire: new Date(p.passportExpiry).getTime(),
            }));
            const passengerEntities = passengerRepo.create(passengerData);
            await passengerRepo.save(passengerEntities);

            const contact = contactRepo.create({
                pnrId: savedPnr.id,
                firstName: input.contactPerson.firstName,
                lastName: input.contactPerson.lastName,
                phone: input.contactPerson.phone,
                email: input.contactPerson.email,
            });
            await contactRepo.save(contact);
            const flightSegments = response?.segment || [];

            const flightData = flightSegments.map((seg: FlightDetailDto) => ({
                pnrId: savedPnr.id,
                airline: seg.airline || seg.airline || '',
                flightNumber: seg.flightNumber || '',
                departureAirport: seg.departureAirport || '',
                arrivalAirport: seg.arrivalAirport || '',
                departureTime: new Date(seg.departureDateTime).getTime(),
                arrivalTime: new Date(seg.arrivalDateTime).getTime(),
                aircraftType: seg.aircraft || undefined,
                bookingClass: seg.cabinClass || undefined,
            }));

            await flightRepo.save(flightRepo.create(flightData));
            const baggageData = response?.baggageDetails || [];
            await baggageRepo.save(
                baggageRepo.create({
                    pnrId: savedPnr.id,
                    detail: { baggageData },
                })
            );
            const taxData = response?.price || [];

            const taxEntities = taxData.map((t) => ({
                pnrId: savedPnr.id,
                taxDetails: taxData,
            }));
            await taxRepo.save(taxRepo.create(taxEntities));
            const totalPrice = response?.totalPrice;
            const priceData = {
                pnrId: savedPnr.id,
                pnrPrice: totalPrice.totalFare,
                adminMarkupPrice: 0,
                agencyMarkupPrice: 0,
                discount: 0,
                bookingPrice: input.price.amount,
                currency: input.price.currency,
            };
            await priceRepo.save(priceRepo.create(priceData));

            await queryRunner.commitTransaction();

            return savedPnr;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            this.logger.error('Error creating PNR from Sabre response:', error);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async checkPassenger(pnrNumber: string): Promise<string> {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);
        const passengerRepo = this.dataSource.getRepository(PnrPassengerEntity);

        const pnr = await pnrRepo.findOne({ where: { pnrNumber } });
        if (!pnr) {
            throw new NotFoundException(`PNR with number "${pnrNumber}" not found.`);
        }

        const passengers = await passengerRepo.find({ where: { pnrId: pnr.id } });

        const counts: Record<'ADT' | 'CNN' | 'INF', number> = {
            ADT: 0,
            CNN: 0,
            INF: 0,
        };

        for (const p of passengers) {
            if (p.passengerType in counts) {
                counts[p.passengerType]++;
            }
        }

        const total = counts.ADT + counts.CNN + counts.INF;

        return `Total Passengers: ${total} (Adults: ${counts.ADT}, Children: ${counts.CNN}, Infants: ${counts.INF})`;
    }
}
