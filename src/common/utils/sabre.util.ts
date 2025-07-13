import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Injectable } from '@nestjs/common';
import { XmlFileReader } from '@/common/utils/xml-string.util';
import * as cheerio from 'cheerio';
import { getEnv } from '@/common/utils/getenv.util';

interface SabreTokenResponse {
    accessToken: string;
}

@Injectable()
export class SabreUtils {
    private readonly url: string;
    private readonly username: string;
    private readonly password: string;
    private readonly org: string;
    private readonly credentials: string;

    constructor(private readonly xmlFileReader: XmlFileReader) {
        this.url = getEnv('SABRE_REST_API_URL');
        this.username = getEnv('SABRE_USERNAME');
        this.password = getEnv('<PASSWORD>');
        this.org = getEnv('SABRE_ORG');
        this.credentials = getEnv('SABRE_CREDENTIALS');
    }

    async getRestToken(): Promise<SabreTokenResponse | null> {
        try {
            const data = `grant_type=password&username=${this.username}-${this.org}-AA&password=${this.password}`;
            const config: AxiosRequestConfig = {
                method: 'post',
                maxBodyLength: Number.POSITIVE_INFINITY,
                url: this.url,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Basic ${this.credentials}`,
                },
                data: data,
            };

            const res: AxiosResponse<SabreTokenResponse> =
                await axios.request(config);
            return { accessToken: res.data.accessToken };
        } catch (error) {
            this.logAxiosError(error);
            return null;
        }
    }

    async getSoapToken(): Promise<SabreTokenResponse | null> {
        try {
            let xmlPayload =
                await this.xmlFileReader.readXmlFile('/sabre/token.xml');
            xmlPayload = xmlPayload
                .replace(/{{SABRE_USERNAME}}/g, this.username)
                .replace(/{{SABRE_PASSWORD}}/g, this.password)
                .replace(/{{SABRE_ORG}}/g, this.org);

            const response = await axios.post(this.url, xmlPayload, {
                headers: {
                    'Content-Type': 'text/xml',
                    Accept: 'text/xml',
                    SOAPAction: '"SessionCreateRQ"',
                },
            });

            const $ = cheerio.load(response.data as unknown as string, {
                xml: true,
            });

            const binarySecurityToken = $('wsse\\:BinarySecurityToken')
                .text()
                .trim();
            if (!binarySecurityToken) {
                console.warn('Security token not found in response');
                return null;
            }
            const accessToken = binarySecurityToken
                ? binarySecurityToken
                : $('BinarySecurityToken').text().trim();
            return { accessToken: accessToken };
        } catch (error) {
            this.logAxiosError(error);
            return null;
        }
    }

    protected logAxiosError(error: any) {
        let msg = error as unknown as string;
        if (axios.isAxiosError(error)) {
            msg = error.response?.data || error.message;
        }
        console.error('ERROR: ', msg);
    }
}
