import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { XMLUtil } from '@/common/utils/xml.util';

@Injectable()
export class FareRulesService {
    private template: string;
    private readonly username: string;
    private readonly password: string;
    private readonly org: string;
    private readonly client_id: string;
    private readonly client_secret: string;
    constructor(
        private readonly xmlFileReader: XMLUtil,
        private configService: ConfigService
    ) {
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
    }

    async onModuleInit() {
        const filePath = '/sabre/fare-rules.xml';
        this.template = await this.xmlFileReader.readXmlFile(filePath);
        if (!this.template) {
            throw new Error('Fare-rules XML template not found');
        }
    }

    generateFareRulesXml(token: string, segments: any, fareBasic: string): string {
        if (!this.template) {
            throw new Error('XML template not loaded yet.');
        }
        const flightSegmentsXml = segments
            .map(
                (seg) => `
           <FlightSegment DepartureDateTime="${seg.departureDate}">
              <DestinationLocation LocationCode="${seg.destination}"/>
              <MarketingCarrier Code="${seg.carrier || seg.operatingCode}"/>
              <OriginLocation LocationCode="${seg.origin}"/>
           </FlightSegment>
    
    `
            )
            .join('\n');

        let xml = this.template.replace('{{FLIGHT_SEGMENTS}}', flightSegmentsXml);
        xml = xml.replace('{{FARE_BASIS}}', fareBasic);
        xml = xml
            .replace(/{{token}}/g, token)
            .replace(/{{SABRE_USERNAME}}/g, this.username)
            .replace(/{{SABRE_PASSWORD}}/g, this.password)
            .replace(/{{SABRE_ORG}}/g, this.org)
            .replace(/{{SABRE_CLIENT_SECRET}}/g, this.client_secret)
            .replace(/{{SABRE_CLIENT_ID}}/g, this.client_id);
        console.log(xml);

        return xml;
    }
}
