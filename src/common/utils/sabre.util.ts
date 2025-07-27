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
        const sabrettl = 12;
        this.ttl = sabrettl;
        const sabrerestapiurl = this.configService.get<'string'>('SABRE_REST_API_URL');
        if (!sabrerestapiurl) {
            throw new Error('Failed to get SABRE_REST_API_URL from env');
        }
        this.rest_url = sabrerestapiurl;
        const soapAPIURL = this.configService.get<'string'>('SABRE_SOAP_API_URL');
        if (!soapAPIURL) {
            throw new Error('Failed to get SABRE_SOAP_API_URL from env');
        }
        this.soap_url = soapAPIURL;
        const sabreusername = this.configService.get<'string'>('SABRE_USERNAME');
        if (!sabreusername) {
            throw new Error('Failed to get SABRE_USERNAME from env');
        }
        this.username = sabreusername;
        const sabrepassword = this.configService.get<'string'>('SABRE_PASSWORD');
        if (!sabrepassword) {
            throw new Error('Failed to get SABRE_PASSWORD from env');
        }
        this.password = sabrepassword;
        const sabreorg = this.configService.get<'string'>('SABRE_ORG');
        if (!sabreorg) {
            throw new Error('Failed to get SABRE_ORG from env');
        }
        this.org = sabreorg;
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
            xmlPayload = xmlPayload
                .replace(/{{SABRE_USERNAME}}/g, this.username)
                .replace(/{{SABRE_PASSWORD}}/g, this.password)
                .replace(/{{SABRE_ORG}}/g, this.org);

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
