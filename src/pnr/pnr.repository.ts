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
import { AgentEntity } from '@/agent/agent.entity';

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

            let adminMarkupValue = 0;
            let agencyMarkupValue = 0;
            try {
                const markups: any = await this.markupUtil.checkUser(user);
                adminMarkupValue = Number(markups?.adminMarkup || 0);
                agencyMarkupValue = Number(markups?.agencyMarkup || 0);
            } catch (e) {
                this.logger.warn('Failed to compute user markups for PNR price save. Defaulting to 0.', e);
            }

            const totalPassengersFromTax = (taxData || []).reduce((sum: number, item: any) => {
                const qty = Number(item?.passengerQuantity ?? 0);
                return sum + (isNaN(qty) ? 0 : qty);
            }, 0);
            const totalPassengers =
                totalPassengersFromTax > 0 ? totalPassengersFromTax : input?.passengers?.length || 0;

            const perPassengerAdminMarkup = Number(adminMarkupValue || 0);
            const perPassengerAgencyMarkup = Number(agencyMarkupValue || 0);
            const perPassengerMarkup = perPassengerAdminMarkup + perPassengerAgencyMarkup;

            const structuredTaxDetails = (taxData || []).map((t: any) => {
                const passengerQuantity = Number(t?.passengerQuantity ?? 0) || 0;

                const safeNumber = (val: any): number => {
                    if (val === null || val === undefined) return 0;
                    const n = typeof val === 'string' ? Number(val) : Number(val);
                    return isNaN(n) ? 0 : n;
                };

                let perPassengerTotal = 0;
                const nestedTotal = t?.TotalFare?.TotalFare?.Amount ?? t?.TotalFare?.TotalFare?.amount;
                const nestedEquiv = t?.TotalFare?.EquivFare?.Amount ?? t?.TotalFare?.EquivFare?.amount;
                const nestedBase = t?.TotalFare?.BaseFare?.Amount ?? t?.TotalFare?.BaseFare?.amount;
                const nestedTaxes = t?.TotalFare?.Taxes?.Tax?.Amount ?? t?.TotalFare?.Taxes?.Tax?.amount;

                if (nestedTotal !== undefined) {
                    perPassengerTotal = safeNumber(nestedTotal);
                } else if (nestedEquiv !== undefined && (nestedTaxes !== undefined || nestedBase !== undefined)) {
                    perPassengerTotal = safeNumber(nestedEquiv) + safeNumber(nestedTaxes ?? 0);
                } else if (nestedBase !== undefined && nestedTaxes !== undefined) {
                    perPassengerTotal = safeNumber(nestedBase) + safeNumber(nestedTaxes);
                }

                const perPassengerTotalWithMarkup = perPassengerTotal + perPassengerMarkup;
                const totalMarkupForThisType = perPassengerMarkup * passengerQuantity;

                const totalAdminMarkupForThisType = perPassengerAdminMarkup * passengerQuantity;
                const totalAgencyMarkupForThisType = perPassengerAgencyMarkup * passengerQuantity;

                return {
                    ...t,
                    individualMarkup: perPassengerMarkup,
                    totalMarkupForThisPaxType: totalMarkupForThisType,
                    individualAdminMarkup: perPassengerAdminMarkup,
                    individualAgencyMarkup: perPassengerAgencyMarkup,
                    totalAdminMarkupForThisPaxType: totalAdminMarkupForThisType,
                    totalAgencyMarkupForThisPaxType: totalAgencyMarkupForThisType,
                    calculations: {
                        perPassengerTotal,
                        perPassengerTotalWithMarkup,
                    },
                };
            });

            const taxEntities = structuredTaxDetails.map((detail) => ({
                pnrId: savedPnr.id,
                taxDetails: detail,
            }));
            await taxRepo.save(taxRepo.create(taxEntities));

            const totalPrice = response?.totalPrice;

            const priceData = {
                pnrId: savedPnr.id,
                pnrPrice: totalPrice.totalFare,
                adminMarkupPrice: perPassengerAdminMarkup * Math.max(totalPassengers, 0),
                agencyMarkupPrice: perPassengerAgencyMarkup * Math.max(totalPassengers, 0),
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

    async checkFlight(pnrNumber: string): Promise<PnrFlightDetailEntity[]> {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);
        const FlightRepo = this.dataSource.getRepository(PnrFlightDetailEntity);

        const pnr = await pnrRepo.findOne({ where: { pnrNumber } });
        if (!pnr) {
            throw new NotFoundException(`PNR with number "${pnrNumber}" not found.`);
        }

        const passengers = await FlightRepo.find({ where: { pnrId: pnr.id } });

        return passengers;
    }

    async getPnrByNumber(pnrNumber: string, user?: any): Promise<any> {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);

        const result = (await pnrRepo
            .createQueryBuilder('pnr')
            .where('pnr.pnrNumber = :pnrNumber', { pnrNumber })
            .leftJoinAndMapMany('pnr.passengers', 'pnr_passengers', 'passengers', 'passengers.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.flights', 'pnr_flight_details', 'flights', 'flights.pnr_id = pnr.id')
            .leftJoinAndMapOne('pnr.contactDetails', 'pnr_contact_details', 'contact', 'contact.pnr_id = pnr.id')
            .leftJoinAndMapOne('pnr.price', 'pnr_price', 'price', 'price.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.baggageDetails', 'pnr_baggage_details', 'baggage', 'baggage.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.taxes', 'pnr_taxes', 'taxes', 'taxes.pnr_id = pnr.id')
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

        if (result?.taxes?.length) {
            const rawTaxes = result.taxes as Array<any>;
            const cleaned = rawTaxes.map((t) => ({ ...(t?.taxDetails || {}) }));

            const role: string | undefined = user?.role;
            const isAdmin = role === 'ADMIN' || role === 'SUBADMIN' || role === 'SUPER_ADMIN';
            const isAgent = role === 'AGENT';

            if (!role || role === 'USER') {
                delete result.taxes;
            } else if (isAgent) {
                const filtered = cleaned.map((detail) => {
                    if (!detail || typeof detail !== 'object') return detail;
                    const copy: any = { ...detail };
                    delete copy.individualAdminMarkup;
                    delete copy.totalAdminMarkupForThisPaxType;
                    delete copy.individualMarkup;
                    delete copy.totalMarkupForThisPaxType;
                    return copy;
                });
                result.taxes = filtered;
            } else if (isAdmin) {
                result.taxes = cleaned;
            } else {
                delete result.taxes;
            }
        }

        return result;
    }

    async getAllPnr(): Promise<PnrEntity[]> {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);
        return await pnrRepo.find();
    }
    async getAllPnrByUser(userId: string, limit: number, offset: number, user?: any): Promise<PnrEntity[]> {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);

        const results = (await pnrRepo
            .createQueryBuilder('pnr')
            .where('pnr.user_id = :userId', { userId })
            .leftJoinAndMapMany('pnr.passengers', 'pnr_passengers', 'passengers', 'passengers.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.flights', 'pnr_flight_details', 'flights', 'flights.pnr_id = pnr.id')
            .leftJoinAndMapOne('pnr.contactDetails', 'pnr_contact_details', 'contact', 'contact.pnr_id = pnr.id')
            .leftJoinAndMapOne('pnr.price', 'pnr_price', 'price', 'price.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.baggageDetails', 'pnr_baggage_details', 'baggage', 'baggage.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.taxes', 'pnr_taxes', 'taxes', 'taxes.pnr_id = pnr.id')
            .take(limit)
            .skip(offset)
            .orderBy('pnr.createdAt', 'DESC')
            .getMany()) as any[];

        return results.map((result) => {
            if (result?.baggageDetails) {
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

            if (result?.taxes?.length) {
                const rawTaxes = result.taxes as Array<any>;
                const cleaned = rawTaxes.map((t) => ({ ...(t?.taxDetails || {}) }));

                const role: string | undefined = user?.role;
                const isAdmin = role === 'ADMIN' || role === 'SUBADMIN' || role === 'SUPER_ADMIN';
                const isAgent = role === 'AGENT';

                if (!role || role === 'USER') {
                    delete result.taxes;
                } else if (isAgent) {
                    const filtered = cleaned.map((detail) => {
                        if (!detail || typeof detail !== 'object') return detail;
                        const copy: any = { ...detail };
                        delete copy.individualAdminMarkup;
                        delete copy.totalAdminMarkupForThisPaxType;
                        delete copy.individualMarkup;
                        delete copy.totalMarkupForThisPaxType;
                        return copy;
                    });
                    result.taxes = filtered;
                } else if (isAdmin) {
                    result.taxes = cleaned;
                } else {
                    delete result.taxes;
                }
            }

            return result;
        });
    }

    async getAllPnrByAgency(agencyId: string, limit: number, offset: number, user?: any): Promise<PnrEntity[]> {
        const agentRepo = this.dataSource.getRepository(AgentEntity);
        const pnrRepo = this.dataSource.getRepository(PnrEntity);

        const agents = await agentRepo.find({ where: { agencyId } });
        const agentIds = agents.map((a) => a.id);
        if (agentIds.length === 0) return [];

        const results = (await pnrRepo
            .createQueryBuilder('pnr')
            .where('pnr.user_id IN (:...agentIds)', { agentIds })
            .leftJoinAndMapMany('pnr.passengers', 'pnr_passengers', 'passengers', 'passengers.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.flights', 'pnr_flight_details', 'flights', 'flights.pnr_id = pnr.id')
            .leftJoinAndMapOne('pnr.contactDetails', 'pnr_contact_details', 'contact', 'contact.pnr_id = pnr.id')
            .leftJoinAndMapOne('pnr.price', 'pnr_price', 'price', 'price.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.baggageDetails', 'pnr_baggage_details', 'baggage', 'baggage.pnr_id = pnr.id')
            .leftJoinAndMapMany('pnr.taxes', 'pnr_taxes', 'taxes', 'taxes.pnr_id = pnr.id')
            .take(limit)
            .skip(offset)
            .orderBy('pnr.createdAt', 'DESC')
            .getMany()) as any[];

        return results.map((result) => {
            if (result?.baggageDetails) {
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

            if (result?.taxes?.length) {
                const rawTaxes = result.taxes as Array<any>;
                const cleaned = rawTaxes.map((t) => ({ ...(t?.taxDetails || {}) }));

                const role: string | undefined = user?.role;
                const isAdmin = role === 'ADMIN' || role === 'SUBADMIN' || role === 'SUPER_ADMIN';
                const isAgent = role === 'AGENT';

                if (!role || role === 'USER') {
                    delete result.taxes;
                } else if (isAgent) {
                    const filtered = cleaned.map((detail) => {
                        if (!detail || typeof detail !== 'object') return detail;
                        const copy: any = { ...detail };
                        delete copy.individualAdminMarkup;
                        delete copy.totalAdminMarkupForThisPaxType;
                        delete copy.individualMarkup;
                        delete copy.totalMarkupForThisPaxType;
                        return copy;
                    });
                    result.taxes = filtered;
                } else if (isAdmin) {
                    result.taxes = cleaned;
                } else {
                    delete result.taxes;
                }
            }

            return result;
        });
    }
}
