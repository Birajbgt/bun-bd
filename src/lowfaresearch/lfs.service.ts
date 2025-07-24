import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { RevalidateDto } from '@/lowfaresearch/lfs.schema';
import { SabreLfsAdapterService } from '@/adapters/sabre/lfs.adapter';

@Injectable()
export class LfsService {
    private readonly logger = new Logger(LfsService.name);

    constructor(private readonly sabreAdapterService: SabreLfsAdapterService) {}

    async RevalidateFlights(input: RevalidateDto): Promise<any> {
        try {
            return await this.sabreAdapterService.sabreLfs(input);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                this.logger.error('Axios error:', error.response?.data || error.message);
            } else {
                this.logger.error('Unexpected error:', error);
            }
            throw error;
        }
    }
}
