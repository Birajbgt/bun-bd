import { Injectable, Logger } from '@nestjs/common';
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

    async createFullPnr(data: {
        pnr: Partial<PnrEntity>;
        passengers?: Partial<PnrPassengerEntity>[];
        taxes?: Partial<PnrTaxEntity>[];
        flights?: Partial<PnrFlightDetailEntity>[];
        contact?: Partial<PnrContactDetailEntity>;
        baggage?: string[];
        price?: Partial<PnrPriceEntity>;
    }) {
        console.log(data);
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const pnrRepo = queryRunner.manager.getRepository(PnrEntity);
            const pnr = pnrRepo.create(data.pnr);
            const savedPnr = await pnrRepo.save(pnr);

            if (data.contact) {
                const contactRepo = queryRunner.manager.getRepository(PnrContactDetailEntity);
                const contact = contactRepo.create({ ...data.contact, pnrId: savedPnr.id });
                await contactRepo.save(contact);
            }

            if (data.passengers?.length) {
                const passengerRepo = queryRunner.manager.getRepository(PnrPassengerEntity);
                const passengers = data.passengers.map((passenger) =>
                    passengerRepo.create({ ...passenger, pnrId: savedPnr.id })
                );
                await passengerRepo.save(passengers);
            }

            if (data.taxes?.length) {
                const taxRepo = queryRunner.manager.getRepository(PnrTaxEntity);
                const taxes = data.taxes.map((tax) => taxRepo.create({ ...tax, pnrId: savedPnr.id }));
                await taxRepo.save(taxes);
            }

            if (data.flights?.length) {
                const flightRepo = queryRunner.manager.getRepository(PnrFlightDetailEntity);
                const flights = data.flights.map((flight) => flightRepo.create({ ...flight, pnrId: savedPnr.id }));
                await flightRepo.save(flights);
            }

            if (data.baggage?.length) {
                const baggageRepo = queryRunner.manager.getRepository(PnrBaggageDetailEntity);
                const baggageEntities = data.baggage.map((item) =>
                    baggageRepo.create({
                        pnrId: savedPnr.id,
                        detail: { baggageDetails: item },
                    })
                );
                await baggageRepo.save(baggageEntities);
            }

            await queryRunner.commitTransaction();
            return savedPnr;
        } catch (error) {
            this.logger.error('PNR creation failed:', error);
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
    async createPnr(data: Partial<PnrEntity>): Promise<PnrEntity> {
        try {
            const pnrRepo = this.dataSource.getRepository(PnrEntity);
            const pnr = pnrRepo.create(data);
            return await pnrRepo.save(pnr);
        } catch (error) {
            this.logger.error('Error creating PNR:', error);
            throw error;
        }
    }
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
}
