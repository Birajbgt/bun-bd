import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrPassengerEntity } from '@/pnr-passenger/pnr-passenger.entity';
import { PnrTaxEntity } from '@/pnr-tax/pnr-tax.entity';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';
import { PnrBaggageDetailEntity } from '@/pnr-baggage/pnr-baggage.entity';
import { PnrContactDetailEntity } from '@/pnr-contact-person/pnr-contact-person.entity';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { FlightDetailDto, PnrSuccessResponseDto } from '@/pnr/dtos/pnr-response.dto';
import { PnrPriceEntity } from '@/pnr-price/pnr-price.entity';
import { parseSectorBaggage } from '@/common/utils/baggage.util';
import { UserTokenPayload } from '@/common/utils/token.util';
import { MarkupUtil } from '@/common/utils/markup.util';

@Injectable()
export class PnrRepository {
    private readonly logger = new Logger(PnrRepository.name);
    constructor(
        private readonly dataSource: DataSource,
        private readonly markupUtil: MarkupUtil
    ) {}

    async createPnrFromSabreResponse(
        response: PnrSuccessResponseDto,
        input: CreatePnrInput,
        user: UserTokenPayload
    ): Promise<PnrEntity> {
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
            const bookedBy = user.role;
            const bookedById = user.id;

            const pnr = pnrRepo.create({
                bookedByType: bookedBy,
                bookedById: bookedById,
                isPaid: false,
                status: PnrStatus.ACTIVE,
                pnrNumber: response?.pnrId || 'ABCPDF',
                tripType: input.tripType,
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
            const flightSegments: FlightDetailDto[] = response?.segment || [];

            const flightData = flightSegments.map((seg: FlightDetailDto) => ({
                pnrId: savedPnr.id,
                airline: seg.airline || seg.airline || '',
                flightNumber: seg.flightNumber || '',
                departureAirport: seg.departureAirport || '',
                departureTerminal: seg.departureTerminal || '',
                arrivalAirport: seg.arrivalAirport || '',
                arrivalTerminal: seg.arrivalTerminal || '',
                departureTime: new Date(seg.departureDateTime).getTime(),
                arrivalTime: new Date(seg.arrivalDateTime).getTime(),
                aircraftType: seg.aircraft || undefined,
                cabinClass: seg.cabinClass || undefined,
                mealCode: seg.mealCode || undefined,
                distance: seg.distance || undefined,
                bookingClass: seg.cabinClass,
                duration: seg.duration || undefined,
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

            // Compute admin and agency markup for the current user
            let adminMarkupValue = 0;
            let agencyMarkupValue = 0;
            try {
                const markups: any = await this.markupUtil.checkUser(user);
                adminMarkupValue = Number(markups?.adminMarkup || 0);
                agencyMarkupValue = Number(markups?.agencyMarkup || 0);
            } catch (e) {
                this.logger.warn('Failed to compute user markups for PNR price save. Defaulting to 0.', e as any);
            }

            const priceData = {
                pnrId: savedPnr.id,
                pnrPrice: totalPrice.totalFare,
                adminMarkupPrice: adminMarkupValue,
                agencyMarkupPrice: agencyMarkupValue,
                discount: 0,
                bookingPrice: input.price.amount,
                currency: input.price.currency,
            } as PnrPriceEntity;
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

    async getPnrByNumber(pnrNumber: string): Promise<any> {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);

        const result = (await pnrRepo
            .createQueryBuilder('pnr')
            .where('pnr.pnrNumber = :pnrNumber', { pnrNumber })
            .leftJoinAndMapMany('pnr.passengers', 'pnr_passengers', 'passengers', 'passengers.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.flights', 'pnr_flight_details', 'flights', 'flights.pnr_id = pnr.id')
            .leftJoinAndMapOne('pnr.contactDetails', 'pnr_contact_details', 'contact', 'contact.pnr_id = pnr.id')
            .leftJoinAndMapOne('pnr.price', 'pnr_price', 'price', 'price.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.baggageDetails', 'pnr_baggage_details', 'baggage', 'baggage.pnr_id = pnr.id')
            .getOne()) as any;

        if (result && result.baggageDetails) {
            const allDetailLines = result.baggageDetails
                .map((b) => b.detail?.baggageData)
                .filter(Boolean)
                .flatMap((details: string[]) => details);
            const baggageMaps = parseSectorBaggage(allDetailLines);
            delete result.baggageDetails;
            result.baggage = baggageMaps;
        }
        if (result?.flights?.length) {
            result.flights = result.flights.map(({ id, createdAt, updatedAt, pnrId, ...rest }) => rest);
        }
        if (result?.contactDetails) {
            const { id, createdAt, updatedAt, pnrId, ...cleanContact } = result.contactDetails;
            result.contactDetails = cleanContact;
        }

        if (result?.price) {
            const { id, createdAt, updatedAt, pnrId, ...cleanPrice } = result.price;
            result.price = cleanPrice;
        }
        if (result?.passengers?.length) {
            result.passengers = result.passengers.map(({ id, createdAt, updatedAt, pnrId, ...rest }) => rest);
        }

        return result;
    }

    async getAllPnr(): Promise<PnrEntity[]> {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);
        return await pnrRepo.find();
    }
}
