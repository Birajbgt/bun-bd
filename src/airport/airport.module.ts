import { Module } from '@nestjs/common';
import { AirportsResolver } from '@/airport/airport.resolver';
import { AirportsService } from '@/airport/airport.service';

@Module({
    providers: [AirportsResolver, AirportsService],
})
export class AirportsModule {}
