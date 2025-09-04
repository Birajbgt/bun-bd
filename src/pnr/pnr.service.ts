import { Injectable, Logger } from '@nestjs/common';
import {
    AgencyPnrResponseDto,
    AgentPnrResponseDto,
    CreatePnrInput,
    CreatePnrOutput,
    UserPnrResponseDto,
} from '@/pnr/pnr.schema';
import { Ticket } from '@/ticket/ticket.schema';
import { SabrePnrAdapterService } from '@/adapters/sabre/pnr.adapter';
import { PnrRepository } from '@/pnr/pnr.repository';
import { UserTokenPayload } from '@/common/utils/token.util';
import { DataSource } from 'typeorm';
import { Commission } from '@/commission/commission.entity';

@Injectable()
export class PnrService {
    private readonly logger = new Logger(PnrService.name);

    constructor(
        private readonly sabrePnrAdapterService: SabrePnrAdapterService,
        private readonly pnrRepository: PnrRepository,
        private readonly dataSource: DataSource
    ) {}

    async Pnr(input: CreatePnrInput, decodedToken: UserTokenPayload): Promise<CreatePnrOutput> {
        try {
            const pnrResponse = await this.sabrePnrAdapterService.createPnr(input, decodedToken);
            if (!pnrResponse.success) {
                return {
                    success: false,
                    message: pnrResponse.status,
                    warning: pnrResponse.message,
                };
            }
            await this.pnrRepository.createPnrFromSabreResponse(pnrResponse, input, decodedToken);
            return {
                success: true,
                message: 'PNR created successfully',
                pnrId: pnrResponse.pnrId,
            };
        } catch (error) {
            this.logger.error('Error in getSabrePnrBody:', error);
            throw error;
        }
    }

    async PnrRetrieval(input: Ticket) {
        try {
            return await this.sabrePnrAdapterService.retrievalPnr(input);
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            return null;
        }
    }

    async deletePnr(input: Ticket) {
        try {
            return await this.sabrePnrAdapterService.deletePnr(input);
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            throw error;
        }
    }

    async PnrDetails(input: Ticket, user?: any) {
        return await this.pnrRepository.getPnrByNumber(input.PNR_Id, user);
    }

    async PnrDetailByUser(user: any, limit: number, offset: number): Promise<UserPnrResponseDto[]> {
        return await this.pnrRepository.getAllPnrByUser(user, limit, offset);
    }
    async PnrDetailsByAgent(user: any, limit: number, offset: number): Promise<AgentPnrResponseDto[]> {
        const res: AgentPnrResponseDto[] = await this.pnrRepository.getAllPnrByUser(user, limit, offset);
        this.logger.log('Successfully retrieve PNRDetailsByAgent:', res);
        return res;
    }

    async PnrDetailsByAgency(user: any, limit: number, offset: number): Promise<AgencyPnrResponseDto[]> {
        const res = await this.pnrRepository.getAllPnrByAgency(limit, offset, user);
        this.logger.log('Successfully retrieve PNRDetailsByAgency:', res);
        return res;
    }

    async PnrDetailsByAdmin(isAdmin: boolean, limit: number, offset: number, user: any) {
        const res = await this.pnrRepository.getAllPnr(limit, offset, isAdmin, user);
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
}
