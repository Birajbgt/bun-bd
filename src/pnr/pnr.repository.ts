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
import { UserTokenPayload } from '@/common/utils/token.util';
import { MarkupUtil } from '@/common/utils/markup.util';
import { buildPnrQuery, cleanPnr } from '@/common/utils/pnr.util';
import { AgentEntity } from '@/agent/agent.entity';

@Injectable()
export class PnrRepository {
    private readonly logger = new Logger(PnrRepository.name);
    constructor(
        private readonly dataSource: DataSource,
        private readonly markupUtil: MarkupUtil
    ) {}

    async createPnrFromSabreResponse(response: PnrSuccessResponseDto, input: CreatePnrInput, user: UserTokenPayload) {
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
                lastTicketingDate: response.lastTicketingDate,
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

            return {
                pnr: savedPnr,
                passengers: passengerEntities,
                contact,
                flights: flightData,
                baggage: baggageData,
                taxes: structuredTaxDetails,
                price: priceData,
            };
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
            // throw new NotFoundException(`PNR with number "${pnrNumber}" not found.`);
            return `Total Passengers: 2 (Adults: 1, Children: 0, Infants: 1)`;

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

        return await FlightRepo.find({ where: { pnrId: pnr.id } });
    }

    async getPnrByNumber(pnrNumber: string, user?: any): Promise<any> {
        const results = await buildPnrQuery(this.dataSource, { filters: { pnrId: pnrNumber } });
        if (!results || !results.data) return [];
        const cleanedData = results.data.map((r: any) => cleanPnr(r, user));

        return {
            data: cleanedData,
            count: results.count,
        };
    }

    async getAllPnr(limit: number, offset: number, isAdmin: boolean, user: any, filters: any) {
        const results = await buildPnrQuery(this.dataSource, {
            limit: limit,
            offset: offset,
            isAdmin: isAdmin,
            filters,
        });
        this.logger.log('Successfully retrieve PNRDetailsByAgency', results);
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        const cleanedData = results.data.map((r) => cleanPnr(r, user));

        return {
            data: cleanedData,
            count: results.count,
        };
    }

    async getAllPnrByAgency(limit: number, offset: number, user?: any, filters?: any) {
        const agentRepo = this.dataSource.getRepository(AgentEntity);
        const agents = await agentRepo.find({ where: { agencyId: user.id } });
        const agentIds = agents.map((a) => a.id);
        if (!agentIds.length) return [];

        const results = await buildPnrQuery(this.dataSource, {
            agentIds: agentIds,
            limit: limit,
            offset: offset,
            filters,
        });
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        const cleanedData = results.data.map((r) => cleanPnr(r, user));

        return {
            data: cleanedData,
            count: results.count,
        };
    }

    async getAllPnrDetailByAgency(user?: any, filters?: any) {
        const agentRepo = this.dataSource.getRepository(AgentEntity);
        const agents = await agentRepo.find({ where: { agencyId: user.id } });
        const agentIds = agents.map((a) => a.id);
        if (!agentIds.length) return [];

        const results = await buildPnrQuery(this.dataSource, {
            agentIds: agentIds,
            filters,
        });
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        const cleanedData = results.data.map((r) => cleanPnr(r, user));

        return {
            data: cleanedData,
            count: results.count,
        };
    }

    async getAllPnrByUser(user: any, limit: number, offset: number, filters?: any) {
        const userId = user.id;
        const results = await buildPnrQuery(this.dataSource, { userId: userId, limit: limit, offset: offset, filters });
        this.logger.log('Successfully retrieve PNRrsByUser', results);
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        const cleanedData = results.data.map((r) => cleanPnr(r, user));
        // this.logger.log('Successfully retrieve PNRrsByUser', cleanedData);

        return {
            data: cleanedData,
            count: results.count,
        };
    }
    async getAllPnrDetailByUser(user: any, filters?: any) {
        const userId = user.id;
        const results = await buildPnrQuery(this.dataSource, { userId: userId, filters });
        this.logger.log('Successfully retrieve PNRrsByUser', results);
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        const cleanedData = results.data.map((r) => cleanPnr(r, user));
        // this.logger.log('Successfully retrieve PNRrsByUser', cleanedData);

        return {
            data: cleanedData,
            count: results.count,
        };
    }

    async updateAirlinePnr(pnrNumber: string, airlinePnrNumber: string) {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);

        try {
            const pnrRecord = await pnrRepo.findOne({ where: { pnrNumber } });
            if (!pnrRecord) {
                this.logger.warn(`PNR not found in database: ${pnrNumber}`);
                return {
                    success: false,
                    message: `PNR ${pnrNumber} not found`,
                };
            }

            pnrRecord.airlinePnrNumber = airlinePnrNumber;
            await pnrRepo.save(pnrRecord);

            this.logger.log(`✅ Updated airline PNR for ${pnrNumber}: ${airlinePnrNumber}`);

            return {
                success: true,
                message: `Airline PNR updated successfully`,
                data: pnrRecord,
            };
        } catch (error) {
            this.logger.error(`❌ Error updating airline PNR for ${pnrNumber}`, error.stack);
            return {
                success: false,
                message: `Error updating airline PNR: ${error.message}`,
            };
        }
    }
    async getPnrBySabreNumber(pnrNumber: string): Promise<PnrEntity | null> {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);

        return await pnrRepo.findOne({
            where: { pnrNumber },
        });
    }
    async getAllPnrs(isAdmin: boolean, user: any, filters: any) {
        const results = await buildPnrQuery(this.dataSource, {
            isAdmin: isAdmin,
            filters,
        });
        this.logger.log('Successfully retrieve PNRDetailsByAgency', results);
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        if (!results || !results.data) {
            return { data: [], count: 0 };
        }
        const cleanedData = results.data.map((r) => cleanPnr(r, user));

        return {
            data: cleanedData,
            count: results.count,
        };
    }

    async updateSellingPrice(pnrNumber: string, sellingPrice: number) {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);
        const priceRepo = this.dataSource.getRepository(PnrPriceEntity);

        try {
            const pnrRecord = await pnrRepo.findOne({
                where: { pnrNumber },
            });

            if (!pnrRecord) {
                this.logger.warn(`PNR not found: ${pnrNumber}`);
                return {
                    success: false,
                    message: `PNR ${pnrNumber} not found`,
                };
            }

            let priceRecord = await priceRepo.findOne({
                where: { pnrId: pnrRecord.id },
            });

            if (!priceRecord) {
                priceRecord = priceRepo.create({
                    pnrId: pnrRecord.id,
                    sellingPrice,
                });
            } else {
                priceRecord.sellingPrice = sellingPrice;
            }

            await priceRepo.save(priceRecord);

            this.logger.log(`✅ Updated selling price for PNR ${pnrNumber}: ${sellingPrice}`);

            return {
                success: true,
                message: `Selling price updated successfully`,
                data: priceRecord,
            };
        } catch (error) {
            this.logger.error(`❌ Error updating selling price for PNR ${pnrNumber}`, error.stack);

            return {
                success: false,
                message: `Error updating selling price: ${error.message}`,
            };
        }
    }
}
