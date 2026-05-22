import { BadRequestException, forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import {
    CreatePnrInput,
    CreatePnrOutput,
    TransactionOutput,
    UpdateBookingStatusRequest,
    UpdateSellingPriceRequest,
} from '@/pnr/pnr.schema';
import { Ticket } from '@/ticket/ticket.schema';
import { SabrePnrAdapterService } from '@/adapters/sabre/pnr.adapter';
import { PnrRepository } from '@/pnr/pnr.repository';
import { UserTokenPayload } from '@/common/utils/token.util';
import { DataSource } from 'typeorm';
import { Commission } from '@/commission/commission.entity';
import { checkDuplicatePnr } from '@/common/utils/duplicate-data.util';
import { TtlService } from '@/ttl/ttl.service';
import { extractPnrInfo, PNRBookingsUtil, PNRTicketBookingsUtil } from '@/common/utils/pnr.util';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { PnrEntity } from '@/pnr/pnr.entity';
import { TransactionType } from '@/transaction/transaction.enums';
import { NotificationService } from '@/notification/notification.service';
import { parseStringPromise } from 'xml2js';

@Injectable()
export class PnrService {
    private readonly logger = new Logger(PnrService.name);

    constructor(
        private readonly sabrePnrAdapterService: SabrePnrAdapterService,
        @Inject(forwardRef(() => TtlService))
        private readonly ttlService: TtlService,
        private readonly pnrRepository: PnrRepository,
        private readonly dataSource: DataSource,
        private readonly notificationService: NotificationService
    ) {}

    async Pnr(input: CreatePnrInput, decodedToken: UserTokenPayload): Promise<CreatePnrOutput> {
        console.log(decodedToken);
        const { isDuplicate, duplicateId } = await checkDuplicatePnr(this.dataSource, {
            passengers: input.passengers.map((p) => ({
                firstName: p.firstName,
                lastName: p.lastName,
                dateOfBirth: new Date(p.dob).getTime(),
                passportNumber: p.passportNumber,
            })),
            flights: input.segments.map((f) => ({
                flightNumber: f.flightNumber,
                departureAirport: f.origin,
                arrivalAirport: f.destination,
                departureTime: new Date(f.departureDateTime).getTime(),
            })),
        });

        if (isDuplicate) {
            throw new Error(`Duplicate PNR found: ${duplicateId}`);
        }
        const pnrResponse = await this.sabrePnrAdapterService.createPnr(input, decodedToken);

        try {
            if (!pnrResponse.success) {
                if (!pnrResponse.success) {
                    // throw new InternalServerErrorException({
                    //     message: 'Failed to create PNR from Sabre',
                    //     errorCode: 'INTERNAL_SERVER_ERROR',
                    //     details: pnrResponse.message ?? null,
                    // });
                    return {
                        success: false,
                        message: pnrResponse.status,
                        warning: pnrResponse.message,
                    };
                }
            }
            const pnr = await this.pnrRepository.createPnrFromSabreResponse(pnrResponse, input, decodedToken);
            const ttl = await this.ttlService.aasignttl(decodedToken, pnrResponse.pnrId);
            this.updateAirlinePNR(pnrResponse.pnrId)
                .then(() => {
                    this.logger.log(`✅ Airline PNR updated for: ${pnrResponse.pnrId}`);
                })
                .catch((err) => {
                    this.logger.error(`❌ Failed to update Airline PNR for ${pnrResponse.pnrId}`, err);
                });

            const transaction: TransactionOutput = {
                transactionCurrency: input.price.currency || 'NPR',
                transactionType: TransactionType.FLIGHT_BOOKING,
                transactionAmount: pnr.price.bookingPrice || 0,
                context: 'PNR',
                contextId: pnrResponse.pnrId,
            };

            return {
                success: true,
                message: 'PNR created successfully',
                transaction: transaction,
                ttlTime: ttl?.timeLimit,
            };
        } catch (error) {
            this.logger.error('Error in getSabrePnrBody:', error);
            throw error;
        }
    }

    async reissue(input: Ticket, decodedToken: UserTokenPayload): Promise<CreatePnrOutput> {
        const pnrResponse = await this.pnrRepository.getPnrByNumber(input.PNR_Id);

        if (!pnrResponse || !pnrResponse.data || pnrResponse.data.length === 0) {
            return {
                success: false,
                message: 'PNR not found',
            };
        }
        const pnr = pnrResponse.data[0];
        const transaction: TransactionOutput = {
            transactionCurrency: pnr.price?.currency || 'NPR',
            transactionType: TransactionType.FLIGHT_BOOKING,
            transactionAmount: Number(pnr.price?.bookingPrice) || 0,
            context: 'PNR',
            contextId: pnr.pnrNumber,
        };
        this.logger.log('Sabre reissue request:', pnr);
        this.logger.log('Sabre reissue request:', pnr?.price);

        return {
            success: true,
            message: 'PNR reissue data fetched successfully',
            transaction: transaction,
            ttlTime: pnr?.lastTicketingDate || null,
        };
    }

    async PnrRetrieval(input: Ticket) {
        try {
            return await this.sabrePnrAdapterService.retrievalPnr(input);
        } catch (error) {
            this.logger.error('Error retrieving PNR:', error);
            return null;
        }
    }

    async deletePnr(input: Ticket) {
        try {
            const pnr = await this.pnrRepository.getPnrByNumber(input.PNR_Id);
            if (!pnr || pnr.count === 0 || !pnr.data || pnr.data.length === 0) {
                throw new BadRequestException(`No PNR found for ${input.PNR_Id}`);
            }

            const pnrRecord = pnr.data[0] as PnrEntity;
            if (pnrRecord.status === PnrStatus.CANCELLED) {
                throw new BadRequestException(`PNR ${input.PNR_Id} is already cancelled`);
            }

            const rawXml = await this.sabrePnrAdapterService.deletePnr(input);

            const parsed = await parseStringPromise(rawXml, {
                explicitArray: false,
                ignoreAttrs: false,
            });

            const envelope = parsed?.['soap-env:Envelope'] ?? parsed?.['SOAP-ENV:Envelope'] ?? parsed?.Envelope;
            const body = envelope?.['soap-env:Body'] ?? envelope?.['SOAP-ENV:Body'] ?? envelope?.Body;
            const cancelRS = body?.OTA_CancelRS;
            const appResults = cancelRS?.['stl:ApplicationResults'] ?? cancelRS?.ApplicationResults;
            const status: string | undefined = appResults?.['$']?.status ?? appResults?.['@_status'];
            const warningMsg: string | undefined =
                appResults?.['stl:Warning']?.['stl:SystemSpecificResults']?.['stl:Message'];

            if (status !== 'Complete' || warningMsg === 'NO ITIN') {
                throw new BadRequestException(
                    `Sabre PNR cancellation failed: ${warningMsg ?? status ?? 'Unknown error'}`
                );
            }

            const pnrRepo = this.dataSource.getRepository(PnrEntity);
            await PNRBookingsUtil(input.PNR_Id, pnrRepo, PnrStatus.CANCELLED);

            if (pnrRecord.bookedById) {
                this.notificationService
                    .sendNotification({
                        title: 'Booking Cancelled',
                        body: `Your booking (PNR: ${input.PNR_Id}) has been cancelled.`,
                        userId: pnrRecord.bookedById,
                        userType: pnrRecord.bookedByType,
                    })
                    .catch((err) => this.logger.error(`Cancellation notification failed: ${err.message}`));
            }

            return {
                success: true,
                message: 'PNR cancelled successfully',
            };
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            throw error;
        }
    }

    async PnrDetail(input: Ticket, user?: any) {
        return await this.pnrRepository.getPnrByNumber(input.PNR_Id, user);
    }

    async PnrDetailByUser(user: any, limit: number, offset: number, filter: any) {
        return await this.pnrRepository.getAllPnrByUser(user, limit, offset, filter);
    }

    async AllPnrDetailsByUser(user: any, filter: any) {
        return await this.pnrRepository.getAllPnrDetailByUser(user, filter);
    }

    async PnrDetailsByAgent(user: any, limit: number, offset: number, filter: any) {
        return await this.pnrRepository.getAllPnrByUser(user, limit, offset, filter);
    }

    async AllPnrDetailsByAgent(user: any, filter: any) {
        return await this.pnrRepository.getAllPnrDetailByUser(user, filter);
    }

    async PnrDetailsByAgency(user: any, limit: number, offset: number, filter: any) {
        return await this.pnrRepository.getAllPnrByAgency(limit, offset, user, filter);
    }

    async AllPnrDetailsByAgency(user: any, filter: any) {
        return await this.pnrRepository.getAllPnrDetailByAgency(user, filter);
    }

    async PnrDetailsByAdmin(isAdmin: boolean, limit: number, offset: number, user: any, filter: any) {
        const res = await this.pnrRepository.getAllPnr(limit, offset, isAdmin, user, filter);
        return res;
    }
    async PnrDetailByAdmin(isAdmin: boolean, user: any, filter: any) {
        const res = await this.pnrRepository.getAllPnrs(isAdmin, user, filter);
        return res;
    }

    async getCommissionFromPNR(pnrNumber: string): Promise<number> {
        try {
            const flightDetails = await this.pnrRepository.checkFlight(pnrNumber);
            const flightDetail = flightDetails?.[0];
            if (!flightDetail) return 0;

            const originAirport = flightDetail.departureAirport;
            const airlineUsed = flightDetail.airline;

            const commissionRepo = this.dataSource.getRepository(Commission);
            const commissionForAirline = await commissionRepo.findOne({ where: { airline: airlineUsed } });
            if (!commissionForAirline) return 0;

            if (
                originAirport === 'KTM' &&
                commissionForAirline.ktmOriginPercentage !== null &&
                commissionForAirline.ktmOriginPercentage !== undefined
            ) {
                return commissionForAirline.ktmOriginPercentage;
            }

            return commissionForAirline.commissionPercentage ?? 0;
        } catch (error) {
            console.error('Error in getCommissionFromPNR:', error);
            return 0;
        }
    }
    async updateAirlinePNR(pnrNumber: string) {
        try {
            const response = await this.sabrePnrAdapterService.retrievalPnr({
                PNR_Id: pnrNumber,
            });
            const { sabrePnr, airlinePnr } = await extractPnrInfo(response);
            if (!airlinePnr) {
                this.logger?.warn?.(`No airline PNR found in Sabre response for ${pnrNumber}`);
                return {
                    success: false,
                    message: `Airline PNR not found for ${pnrNumber}`,
                };
            }
            const result = await this.pnrRepository.updateAirlinePnr(sabrePnr || pnrNumber, airlinePnr);
            return {
                success: result.success,
                message: result.message,
                data: {
                    sabrePnr,
                    airlinePnr,
                    dbRecord: result.data,
                },
            };
        } catch (error) {
            this.logger?.error?.(`❌ Error in updateAirlinePNR for ${pnrNumber}`, error.stack);
            return {
                success: false,
                message: `Error updating airline PNR: ${error.message}`,
            };
        }
    }
    async updateBookingStatus(input: UpdateBookingStatusRequest) {
        const repo = this.dataSource.getRepository(PnrEntity);
        try {
            const res = await PNRTicketBookingsUtil(input.PNR_Id, repo, input.ticketStatus);

            return {
                success: true,
                message: 'PNR updated from Sabre successfully',
                data: res,
            };
        } catch (err) {
            return {
                success: false,
                message: `Error updating Ticket URL: ${err.message}`,
            };
        }
    }
    async updateSellingPriceStatus(input: UpdateSellingPriceRequest) {
        try {
            const res = await this.pnrRepository.updateSellingPrice(input.PNR_Id, input.sellingPrice);

            return {
                success: true,
                message: 'Selling price updated in PNR ',
                data: res,
            };
        } catch (err) {
            return {
                success: false,
                message: `Error updating Ticket URL: ${err.message}`,
            };
        }
    }
    async updateTicketUrl(pnrNumber: string, ticketUrl: string) {
        const repo = this.dataSource.getRepository(PnrEntity);
        try {
            const pnr = await repo.findOne({ where: { pnrNumber } });
            if (!pnr) {
                return { success: false, message: `PNR ${pnrNumber} not found` };
            }
            pnr.ticketUrl = ticketUrl;
            await repo.save(pnr);

            return {
                success: true,
                message: 'Ticket URL updated successfully',
                data: pnr,
            };
        } catch (err) {
            return {
                success: false,
                message: `Error updating Ticket URL: ${err.message}`,
            };
        }
    }
    async updateInvoiceUrl(pnrNumber: string, invoiceUrl: string) {
        const repo = this.dataSource.getRepository(PnrEntity);

        try {
            const pnr = await repo.findOne({ where: { pnrNumber } });
            if (!pnr) {
                return { success: false, message: `PNR ${pnrNumber} not found` };
            }

            pnr.invoiceUrl = invoiceUrl;
            await repo.save(pnr);

            return {
                success: true,
                message: 'Invoice URL updated successfully',
                data: pnr,
            };
        } catch (err) {
            return {
                success: false,
                message: `Error updating Invoice URL: ${err.message}`,
            };
        }
    }

    async updateGivenTtl(pnrNumber: string, ttl: number) {
        const repo = this.dataSource.getRepository(PnrEntity);

        try {
            const pnr = await repo.findOne({
                where: { pnrNumber },
            });

            if (!pnr) {
                return {
                    success: false,
                    message: `PNR ${pnrNumber} not found`,
                };
            }
            pnr.givenTtl = ttl;
            await repo.save(pnr);

            return {
                success: true,
                message: 'TTL updated successfully',
                data: pnr,
            };
        } catch (err) {
            return {
                success: false,
                message: `Error updating TTL: ${err.message}`,
            };
        }
    }
}
