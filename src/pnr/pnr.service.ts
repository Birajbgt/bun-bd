import { HttpException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { Ticket } from '@/ticket/ticket.schema';
import { SabrePnrAdapterService } from '@/adapters/sabre/pnr.adapter';
import { PnrRepository } from '@/pnr/pnr.repository';

@Injectable()
export class PnrService {
    private readonly logger = new Logger(PnrService.name);

    constructor(
        private readonly sabrePnrAdapterService: SabrePnrAdapterService,
        private readonly pnrRepository: PnrRepository
    ) {}

    async Pnr(input: CreatePnrInput): Promise<any> {
        try {
            const PnrResponse = await this.sabrePnrAdapterService.sabreCreatePnr(input);

            await this.pnrRepository.createPnrFromSabreResponse(PnrResponse, input);

            return PnrResponse;
        } catch (error) {
            this.logger.error('Error in getSabrePnrBody:', error);

            if (error instanceof HttpException) {
                throw error;
            }

            throw new InternalServerErrorException('Unexpected error occurred');
        }
    }

    async PnrRetrieval(input: Ticket) {
        try {
            return await this.sabrePnrAdapterService.sabreRetrievalPnr(input);
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            return null;
        }
    }
    async deletePnr(input: Ticket) {
        try {
            return await this.sabrePnrAdapterService.sabreDeletePnr(input);
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            throw error;
        }
    }

    async PnrDetails(input: Ticket) {
        return await this.pnrRepository.getPnrByNumber(input.PNR_Id);
    }
    async AllPnr() {
        return await this.pnrRepository.getAllPnr();
    }
}
