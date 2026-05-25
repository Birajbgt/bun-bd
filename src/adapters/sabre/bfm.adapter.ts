import { Injectable, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import { NormalizeResponse } from '@/common/utils/normalize-bfm-response.util';
import { BfmRequestInput } from '@/bfm/bfm.schema';
import { RequestDto } from '@/bfm/dtos/bfm-request.dto';
import axios, { AxiosResponse } from 'axios';
import { groupedItineraryResponseDto, SabreBfmRawResponseDto } from '@/bfm/dtos/sabre-bfm.dto';
import { FareRulesService } from '@/common/utils/fare-rule.util';

@Injectable()
export class SabreAdapterService {
    private readonly logger = new Logger(SabreAdapterService.name);

    private readonly restURL: string;
    private readonly soapURL: string;
    private headers!: { 'Content-Type': string; Authorization: string };

    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private normalizeResponse: NormalizeResponse,
        private readonly fareRulesService: FareRulesService
    ) {
        const sabreRestAPIUrl = this.configService.get<string>('SABRE_REST_API_URL');
        if (!sabreRestAPIUrl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabreRestAPIUrl;
        const soapAPIURL = this.configService.get<'string'>('SABRE_SOAP_API_URL');
        if (!soapAPIURL) {
            throw new Error('Failed to get SABRE_SOAP_API_URL from env');
        }
        this.soapURL = soapAPIURL;
    }

    async sabreBfm(input: BfmRequestInput, userToken: any): Promise<any> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const dto = new RequestDto(input);
        const requestBody = dto.requestBody;
        this.headers = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token.access_token}`,
        };
        try {
            this.logger.debug(`BFM request: ${JSON.stringify(requestBody, null, 2)}`);
            const response: AxiosResponse<SabreBfmRawResponseDto> = await axios.post(
                `${this.restURL}/v5/offers/shop`,
                requestBody,
                { headers: this.headers }
            );
            this.logger.debug(`BFM HTTP status: ${response.status}`);
            const topKeys = Object.keys(response.data || {});
            this.logger.debug(`BFM response top-level keys: ${JSON.stringify(topKeys)}`);
            const gir = response.data.groupedItineraryResponse;
            if (!gir) {
                this.logger.error(
                    `groupedItineraryResponse missing. Full response: ${JSON.stringify(response.data).slice(0, 2000)}`
                );
            } else {
                this.logger.debug(
                    `GIR version=${gir.version}, itineraryGroupsCount=${gir.itineraryGroups?.length ?? 0}, messages=${JSON.stringify(gir.messages)}`
                );
                if (gir.itineraryGroups?.length) {
                    const firstGroup = gir.itineraryGroups[0];
                    this.logger.debug(
                        `First group legDescriptions: ${JSON.stringify(firstGroup?.groupDescription?.legDescriptions)}`
                    );
                    this.logger.debug(`First group itineraries count: ${firstGroup?.itineraries?.length ?? 0}`);
                }
            }
            const res: groupedItineraryResponseDto = gir;
            return this.normalizeResponse.normalizeResponse(res, input, userToken);
        } catch (error) {
            this.logger.error('Error during flight search:', error);
            throw error;
        }
    }
    async getFare(input: any) {
        if (!input?.segments || input.segments.length === 0) {
            throw new Error('Segments missing for fare request');
        }
        const token = await this.tokenService.getSoapToken();
        if (!token) {
            throw new Error('Sabre token missing');
        }
        try {
            const soapXml = await this.fareRulesService.generateFareRulesXml(
                token.access_token,
                input.segments,
                input.fareBasis
            );
            const fareResponse = await axios.post(this.soapURL, soapXml, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    Action: 'OTA_AirRulesLLSRQ',
                },
            });
            return fareResponse.data;
        } catch (error) {
            this.logger.error('Error deleting PNR:', error);
            throw error;
        }
    }
}
