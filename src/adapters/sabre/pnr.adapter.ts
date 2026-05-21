import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { CreatePnrInput } from '@/pnr/pnr.schema';
import { PnrRequestDto } from '@/pnr/dtos/pnr-request.dto';
import { Ticket } from '@/ticket/ticket.schema';
import { XMLUtil } from '@/common/utils/xml.util';
import { NormalizePnrResponse } from '@/common/utils/normalize-pnr-response.util';
import { SabrePnrResponseDto } from '@/pnr/dtos/sabre-pnr-response.dto';
import { PnrErrorResponseDto, PnrSuccessResponseDto } from '@/pnr/dtos/pnr-response.dto';
import { MarkupUtil } from '@/common/utils/markup.util';
import { AppConfigService } from '@/common/service/appConfig.service';

@Injectable()
export class SabrePnrAdapterService {
    private readonly logger = new Logger(SabrePnrAdapterService.name);

    private readonly restURL: string;
    private readonly soapURL: string;
    private headers!: { Authorization: string };
    private params!: { mode: string };

    constructor(
        private readonly tokenService: SabreUtil,
        private configService: ConfigService,
        private normalizeResponse: NormalizePnrResponse,
        private readonly xmlFileReader: XMLUtil,
        private readonly markupUtil: MarkupUtil,
        private readonly appConfig: AppConfigService
    ) {
        const sabreRestApiUrl = this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabreRestApiUrl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.restURL = sabreRestApiUrl;
        const soapAPIURL = this.configService.get<'string'>('SABRE_SOAP_API_URL');
        if (!soapAPIURL) {
            throw new Error('Failed to get SABRE_SOAP_API_URL from env');
        }
        this.soapURL = soapAPIURL;
    }

    async createPnr(input: CreatePnrInput, UserToken: any): Promise<PnrSuccessResponseDto | PnrErrorResponseDto> {
        const token = await this.tokenService.getRestToken();
        if (!token) throw new Error('Sabre token missing');
        const dto = new PnrRequestDto(input, this.appConfig);
        const requestBody = dto.requestBody;
        try {
            const markups = (await this.markupUtil.checkUser(UserToken)) as {
                adminMarkup?: number;
                agencyMarkup?: number;
            } | null;
            const adminMarkup = Number(markups?.adminMarkup ?? 0);
            const agencyMarkup = Number(markups?.agencyMarkup ?? 0);
            const totalMarkup = adminMarkup + agencyMarkup;

            const currentAmount = Number(
                requestBody?.CreatePassengerNameRecordRQ?.AirPrice?.[0]?.PriceComparison?.AmountSpecified ??
                    input?.price?.amount ??
                    0
            );
            const netAmount = Math.max(currentAmount - totalMarkup, 0);
            if (
                requestBody?.CreatePassengerNameRecordRQ?.AirPrice?.[0]?.PriceComparison &&
                typeof requestBody.CreatePassengerNameRecordRQ.AirPrice[0].PriceComparison === 'object'
            ) {
                requestBody.CreatePassengerNameRecordRQ.AirPrice[0].PriceComparison.AmountSpecified = netAmount;
            }
        } catch (e) {
            this.logger.warn('Failed to compute markup for PNR request; proceeding without netting.', e);
        }

        this.headers = {
            Authorization: `Bearer ${token.access_token}`,
        };
        this.params = {
            mode: 'create',
        };
        const response = await axios.post(`${this.restURL}/v2.5.0/passenger/records`, requestBody, {
            headers: this.headers,
            params: this.params,
        });
        if (response.status === 400) {
            this.logger.error('PNR creation failed:', response.data);
            throw new BadRequestException('Error occurred while creating PNR');
        }
        try {
            const pnr: SabrePnrResponseDto = response.data;
            const status = pnr.CreatePassengerNameRecordRS.ApplicationResults.status;

            if (status !== 'Complete') {
                console.log(JSON.stringify(pnr));
                const errorResponse: PnrErrorResponseDto = {
                    success: false,
                    status,
                    message: pnr.CreatePassengerNameRecordRS.ApplicationResults.Warning,
                };

                this.logger.error('PNR creation failed:', errorResponse);
                return errorResponse;
            }

            return this.normalizeResponse.normalizePnrResponse(pnr);
        } catch (error) {
            this.logger.error('Error during PNR creation:', error);
            throw new InternalServerErrorException('Unexpected error occurred while creating PNR');
        }
    }

    async retrievalPnr(input: Ticket): Promise<any> {
        let token = await this.tokenService.getSoapToken();
        this.logger.log('Sabre token:', token);
        if (!token || !token.access_token) {
            this.logger.warn('Sabre token missing or invalid — fetching new token...');
            token = await this.tokenService.getSoapToken();

            if (!token || !token.access_token) {
                throw new Error('Failed to obtain Sabre SOAP token');
            }
        }

        if (!this.xmlFileReader) {
            this.logger.error('xmlFileReader is not initialized');
            throw new Error('Internal server error');
        }
        try {
            let Payload = await this.xmlFileReader.readXmlFile('sabre/ignore-transaction.xml');
            Payload = Payload.replace(/{{token}}/g, token?.access_token).replace(/{{confirmationId}}/g, input.PNR_Id);
            this.logger.log('ignore payload:', Payload);

            await axios.post(this.soapURL, Payload, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    SOAPAction: '"IgnoreTransactionLLSRQ"',
                },
            });
            let xmlPayload = await this.xmlFileReader.readXmlFile('sabre/pnr-retrival.xml');
            xmlPayload = xmlPayload
                .replace(/{{token}}/g, token?.access_token)
                .replace(/{{confirmationId}}/g, input.PNR_Id);
            this.logger.log('Retrieval payload:', xmlPayload);

            const response = await axios.post(this.soapURL, xmlPayload, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    SOAPAction: '"TravelItineraryReadRQ"',
                },
            });
            console.log(response);
            return response.data;
        } catch (e: any) {
            this.logger.error('Error during PNR retrieval:', e);
            if (e?.response) {
                const sabreMsg: string = e.response.data ?? '';
                const faultMatch = sabreMsg.match(/<faultstring[^>]*>([\s\S]*?)<\/faultstring>/i);
                const detail = faultMatch?.[1]?.trim() ?? `Sabre HTTP ${e.response.status}`;
                throw new BadRequestException(`Sabre retrieval failed: ${detail}`);
            }
            throw new BadRequestException(e?.message ?? 'PNR retrieval failed');
        }
    }

    async deletePnr(input: Ticket): Promise<string> {
        const token = await this.tokenService.getSoapToken();
        if (!token?.access_token) {
            throw new Error('Sabre SOAP token missing');
        }
        this.logger.log(`[deletePnr] token prefix: ${token.access_token.slice(0, 30)}...`);

        const soapHeaders = {
            'Content-Type': 'text/xml',
            Accept: 'text/xml',
        };

        const extractFault = (data: string): string => {
            const m = data.match(/<faultstring[^>]*>([\s\S]*?)<\/faultstring>/i);
            return m?.[1]?.trim() ?? data.slice(0, 300);
        };

        // Step 1: IgnoreTransaction — reset any open session context
        try {
            let ignorePayload = await this.xmlFileReader.readXmlFile('sabre/ignore-transaction.xml');
            ignorePayload = ignorePayload.replace(/{{token}}/g, token.access_token).replace(/{{confirmationId}}/g, input.PNR_Id);
            this.logger.log('[deletePnr] Step 1: IgnoreTransaction');
            await axios.post(this.soapURL, ignorePayload, { headers: { ...soapHeaders, SOAPAction: '"IgnoreTransactionLLSRQ"' } });
            this.logger.log('[deletePnr] Step 1: OK');
        } catch (e: any) {
            const detail = e?.response ? extractFault(e.response.data ?? '') : (e?.message ?? 'unknown');
            this.logger.warn(`[deletePnr] Step 1 failed (non-fatal): ${detail}`);
            // IgnoreTransaction failure is non-fatal — proceed anyway
        }

        // Step 2: TravelItineraryReadRQ — load PNR into session work area
        try {
            let readPayload = await this.xmlFileReader.readXmlFile('sabre/pnr-retrival.xml');
            readPayload = readPayload.replace(/{{token}}/g, token.access_token).replace(/{{confirmationId}}/g, input.PNR_Id);
            this.logger.log(`[deletePnr] Step 2: TravelItineraryRead for ${input.PNR_Id}`);
            const r = await axios.post(this.soapURL, readPayload, { headers: { ...soapHeaders, SOAPAction: '"TravelItineraryReadRQ"' } });
            this.logger.log(`[deletePnr] Step 2: OK (status ${r.status})`);
        } catch (e: any) {
            const detail = e?.response ? extractFault(e.response.data ?? '') : (e?.message ?? 'unknown');
            this.logger.error(`[deletePnr] Step 2 failed: ${detail}`);
            throw new BadRequestException(`Sabre cancel failed at step 2 (read): ${detail}`);
        }

        // Step 3: OTA_CancelLLSRQ — cancel all segments in session work area
        let cancelResponse: any;
        try {
            let cancelPayload = await this.xmlFileReader.readXmlFile('sabre/pnr-cancel.xml');
            cancelPayload = cancelPayload.replace(/{{token}}/g, token.access_token);
            this.logger.log('[deletePnr] Step 3: OTA_Cancel');
            cancelResponse = await axios.post(this.soapURL, cancelPayload, { headers: { ...soapHeaders, SOAPAction: '"OTA_CancelLLSRQ"' } });
            this.logger.log(`[deletePnr] Step 3: OK — ${String(cancelResponse.data).slice(0, 300)}`);
        } catch (e: any) {
            const detail = e?.response ? extractFault(e.response.data ?? '') : (e?.message ?? 'unknown');
            this.logger.error(`[deletePnr] Step 3 failed: ${detail}`);
            throw new BadRequestException(`Sabre cancel failed at step 3 (cancel): ${detail}`);
        }

        // Step 4: EnhancedEndTransactionLLSRQ — commit the cancellation
        try {
            let endTxnPayload = await this.xmlFileReader.readXmlFile('sabre/pnr-end-transaction.xml');
            endTxnPayload = endTxnPayload.replace(/{{token}}/g, token.access_token);
            this.logger.log('[deletePnr] Step 4: EndTransaction');
            await axios.post(this.soapURL, endTxnPayload, { headers: { ...soapHeaders, SOAPAction: '"EndTransactionLLSRQ"' } });
            this.logger.log('[deletePnr] Step 4: OK — PNR cancelled successfully');
        } catch (e: any) {
            const detail = e?.response ? extractFault(e.response.data ?? '') : (e?.message ?? 'unknown');
            this.logger.error(`[deletePnr] Step 4 failed: ${detail}`);
            throw new BadRequestException(`Sabre cancel failed at step 4 (end-txn): ${detail}`);
        }

        return cancelResponse.data as string;
    }
}
