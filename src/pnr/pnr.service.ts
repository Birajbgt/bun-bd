import { Injectable, Logger } from '@nestjs/common';
import { CreatePnrInput, CreatePnrOutput } from '@/pnr/pnr.schema';
import { Ticket } from '@/ticket/ticket.schema';
import { SabrePnrAdapterService } from '@/adapters/sabre/pnr.adapter';
import { PnrRepository } from '@/pnr/pnr.repository';
import { UserTokenPayload } from '@/common/utils/token.util';

@Injectable()
export class PnrService {
    private readonly logger = new Logger(PnrService.name);

    constructor(
        private readonly sabrePnrAdapterService: SabrePnrAdapterService,
        private readonly pnrRepository: PnrRepository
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

    async AllPnr() {
        return await this.pnrRepository.getAllPnr();
    }
}
