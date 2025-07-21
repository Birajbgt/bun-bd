import { Injectable, Logger } from '@nestjs/common';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { GroupedItineraryResponseDto } from '@/bfm/dtos/bfm.dto';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';

@Injectable()
export class BmfService {
    private readonly logger = new Logger(BmfService.name);
    constructor(private readonly sabreAdapterService: SabreAdapterService) {}

    async searchFlights(input: BfmRequestInput): Promise<GroupedItineraryResponseDto> {
        try {
            return await this.sabreAdapterService.sabreBfm(input);
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw new Error('Failed to search flights');
        }
    }
}
