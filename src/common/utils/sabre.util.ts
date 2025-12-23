import { XMLUtil } from '@/common/utils/xml.util';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import * as cheerio from 'cheerio';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

interface SabreTokenResponse {
    access_token: string;
}

@Injectable()
export class SabreUtil {
    private readonly rest_url: string;
    private readonly username: string;
    private readonly password: string;
    private readonly org: string;
    private readonly client_id: string;
    private readonly client_secret: string;
    private readonly credentials: string;
    private readonly soap_url: string;
    private readonly ttl: number;
    private readonly logger = new Logger(SabreUtil.name);

    constructor(
        private readonly xmlFileReader: XMLUtil,
        private configService: ConfigService,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache
    ) {
        this.ttl = 12;
        const sabreRestAPIUrl = this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabreRestAPIUrl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.rest_url = sabreRestAPIUrl;
        const soapAPIURL = this.configService.get<'string'>('SABRE_SOAP_API_URL');
        if (!soapAPIURL) {
            throw new Error('Failed to get SABRE_SOAP_API_URL from env');
        }
        this.soap_url = soapAPIURL;
        const sabreUserName = this.configService.get<'string'>('SABRE_USERNAME');
        if (!sabreUserName) {
            throw new Error('Failed to get SABRE_USERNAME from env');
        }
        this.username = sabreUserName;
        const sabrePassword = this.configService.get<'string'>('SABRE_PASSWORD');
        if (!sabrePassword) {
            throw new Error('Failed to get SABRE_PASSWORD from env');
        }
        this.password = sabrePassword;
        const sabreOrg = this.configService.get<'string'>('SABRE_ORG');
        if (!sabreOrg) {
            throw new Error('Failed to get SABRE_ORG from env');
        }
        this.org = sabreOrg;
        const sabreClientId = this.configService.get<'string'>('SABRE_CLIENT_ID');
        if (!sabreClientId) {
            throw new Error('Failed to get SABRE_ORG from env');
        }
        this.client_id = sabreClientId;
        const sabreClientSecret = this.configService.get<'string'>('SABRE_CLIENT_SECRET');
        if (!sabreClientSecret) {
            throw new Error('Failed to get SABRE_ORG from env');
        }
        this.client_secret = sabreClientSecret;
        const credentials = this.configService.get<'string'>('SABRE_CREDENTIALS');
        if (!credentials) {
            throw new Error('Failed to get SABRE_CREDENTIALS from env');
        }
        this.credentials = credentials;
    }

    async getRestToken(): Promise<SabreTokenResponse | null> {
        try {
            const cachedToken = await this.cacheManager.get<string>('sabre_rest_token');
            if (cachedToken) {
                return { access_token: cachedToken };
            }
            const data = `grant_type=password&username=${this.username}-${this.org}-AA&password=${this.password}`;
            const config: AxiosRequestConfig = {
                method: 'post',
                maxBodyLength: Number.POSITIVE_INFINITY,
                url: `${this.rest_url}/v3/auth/token`,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Basic ${this.credentials}`,
                },
                data: data,

            };
            const res: AxiosResponse<SabreTokenResponse> = await axios.request(config);
            const token = res.data.access_token;

            await this.cacheManager.set('sabre_rest_token', token, this.ttl * 1000);

            return { access_token: token };
        } catch (error) {
            this.logger.error(error);
            return null;
        }
    }

    async getSoapToken(): Promise<SabreTokenResponse | null> {
        try {
            const cachedToken = await this.cacheManager.get<string>('sabre_soap_token');

            if (cachedToken) {
                return { access_token: cachedToken };
            }

            let xmlPayload = await this.xmlFileReader.readXmlFile('/sabre/token.xml');
            this.logger.log(xmlPayload);
            xmlPayload = xmlPayload
                .replace(/{{SABRE_USERNAME}}/g, this.username)
                .replace(/{{SABRE_PASSWORD}}/g, this.password)
                .replace(/{{SABRE_ORG}}/g, this.org)
                .replace(/{{SABRE_CLIENT_SECRET}}/g, this.client_secret)
                .replace(/{{SABRE_CLIENT_ID}}/g, this.client_id);

            const response = await axios.post(this.soap_url, xmlPayload, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    SOAPAction: '"SessionCreateRQ"',
                },
            });

            const $ = cheerio.load(response.data as unknown as string, {
                xml: true,
            });

            const binarySecurityToken = $('wsse\\:BinarySecurityToken').text().trim();
            if (!binarySecurityToken) {
                console.warn('Security token not found in response');
                return null;
            }
            const token = binarySecurityToken ? binarySecurityToken : $('BinarySecurityToken').text().trim();
            await this.cacheManager.set('sabre_rest_token', token, this.ttl * 1000);

            return { access_token: token };
        } catch (error) {
            this.logger.error(error);
            return null;
        }
    }
}
