import { Args, Query, Resolver } from '@nestjs/graphql';
import { Logger } from '@nestjs/common';
import { AirportsService } from '@/airport/airport.service';
import { AirportInputDto, PaginatedAirportsDto } from '@/airport/airport.schema';

@Resolver()
export class AirportsResolver {
    private readonly logger = new Logger(AirportsResolver.name);

    constructor(private readonly airportsService: AirportsService) {}

    @Query(() => PaginatedAirportsDto)
    getAirports(@Args('input') input: AirportInputDto): PaginatedAirportsDto {
        try {
            this.logger.log(input);
            const { page = 0, size = 10, searchQuery } = input || {};
            const { items, total } = this.airportsService.paginatedResult(page, size, searchQuery);
            return {
                data: items,
                total,
                page,
                size,
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
