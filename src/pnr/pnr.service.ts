import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { SabreUtil } from '@/common/utils/sabre.util';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { Ticket } from '@/ticket/ticket.schema';
import { XMLUtil } from '@/common/utils/xml.util';
import { SabrePnrAdapterService } from '@/adapters/sabre/pnr.adapter';

@Injectable()
export class PnrService {
    private readonly logger = new Logger(PnrService.name);

    private readonly soapURL: string;
    constructor(
        private readonly tokenService: SabreUtil,
        private xmlFileReader: XMLUtil,
        private readonly sabrePnrAdapterService: SabrePnrAdapterService
    ) {}

    async Pnr(input: CreatePnrInput): Promise<any> {
        try {
            return await this.sabrePnrAdapterService.sabreCreatePnr(input);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
            }
            throw error;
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
}
