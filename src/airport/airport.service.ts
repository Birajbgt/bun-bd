import { Injectable } from '@nestjs/common';
import Fuse from 'fuse.js';
import type { IFuseOptions } from 'fuse.js';
import { AirportDto } from '@/airport/airport.schema';
import airportsData from '@/json/airport.json';

type Airport = {
    code: string;
    airport: string;
    location: string;
};

@Injectable()
export class AirportsService {
    private readonly airports: Airport[];
    private readonly fuse: Fuse<Airport>;

    constructor() {
        this.airports = (airportsData as any[]).map((a) => ({
            code: a.iata,
            airport: a.name,
            location: a.location,
        }));

        const options: IFuseOptions<Airport> = {
            keys: [
                { name: 'code', weight: 0.5 },
                { name: 'airport', weight: 0.3 },
                { name: 'location', weight: 0.2 },
            ],
            threshold: 0.3,
            ignoreLocation: true,
        };

        this.fuse = new Fuse(this.airports, options);
    }

    paginatedResult(page: number = 0, size: number = 10, searchQuery?: string): { items: AirportDto[]; total: number } {
        let results: Airport[];

        if (searchQuery) {
            results = this.fuse.search(searchQuery).map((r) => r.item);
        } else {
            results = this.airports;
        }

        const total = results.length;
        const start = page * size;
        const end = start + size;

        const items: AirportDto[] = results.slice(start, end).map((a) => ({
            code: a.code,
            airport: a.airport,
            location: a.location,
        }));

        return { items, total };
    }
}
