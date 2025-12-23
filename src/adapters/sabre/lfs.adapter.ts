import { Injectable, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosResponse } from 'axios';
import { groupedItineraryResponseDto, SabreBfmRawResponseDto } from '@/bfm/dtos/sabre-bfm.dto';
import { RevalidateDto } from '@/lfs/lfs.schema';
import { NormalizeLfsResponse } from '@/common/utils/normalize-lfs-response.util';
import { RevalidateRequestDto } from '@/lfs/dtos/lfs-request.dto';
import { GroupedItineraryResponseDto } from '@/bfm/dtos/bfm.dto';
import { TokenUtil } from '@/common/utils/token.util';
import { MarkupUtil } from '@/common/utils/markup.util';
import { SabreAdapterService } from '@/adapters/sabre/bfm.adapter';

@Injectable()
export class SabreLfsAdapterService {
    private readonly logger = new Logger(SabreLfsAdapterService.name);

    private readonly restURL;
    private headers: { Authorization: string };

    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private readonly tokenUtil: TokenUtil,
        private readonly markupUtil: MarkupUtil,
        private readonly sabreAdapterService: SabreAdapterService
    ) {
        const sabreRestApiUrl = this.configService.get<string>('SABRE_REST_API_URL');
        if (!sabreRestApiUrl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabreRestApiUrl;
    }
    async sabreLfs(input: RevalidateDto, userToken: any): Promise<GroupedItineraryResponseDto | null> {
        const decodedToken = this.tokenUtil.decodeToken(userToken);
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const dto = new RevalidateRequestDto(input);
        const requestBody = dto.requestBody;
        this.headers = {
            Authorization: `Bearer ${token.access_token}`,
        };
        try {
            const response: AxiosResponse<SabreBfmRawResponseDto> = await axios.post(
                `${this.restURL}/v4/shop/flights/revalidate`,
                requestBody,
                {
                    headers: this.headers,
                }
            );

            const res: groupedItineraryResponseDto = response.data.groupedItineraryResponse;
            const markups = await this.markupUtil.checkUser(decodedToken);
            const fareService: SabreAdapterService = this.sabreAdapterService;
            return NormalizeLfsResponse.normalizeLfsResponse(res, input, fareService, markups || null);
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw new Error('Failed to search flights');
        }
    }
}
