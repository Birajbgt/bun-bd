import { Injectable } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';

interface FlightSegment {
    origin: string;
    destination: string;
    carrier: string;
    departureDate: string;
}

@Injectable()
export class FareRulesService {
    private templatePath = join(__dirname, '../templates/fare-rules.xml');

    generateFareRulesXml(segments: FlightSegment[], fareBasis: string, token: string): string {
        const template = readFileSync(this.templatePath, 'utf-8');

        const flightSegmentsXml = segments
            .map(
                (seg) => `
        <FlightSegment DepartureDateTime="${seg.departureDate}">
            <OriginLocation LocationCode="${seg.origin}"/>
            <DestinationLocation LocationCode="${seg.destination}"/>
            <MarketingCarrier Code="${seg.carrier}"/>
        </FlightSegment>
    `
            )
            .join('');

        let xml = template.replace('{{FLIGHT_SEGMENTS}}', flightSegmentsXml);
        xml = xml.replace('{{FARE_BASIS}}', fareBasis);
        xml = xml.replace('{{TOKEN}}', token);

        return xml;
    }
}
