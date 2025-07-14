import { Resolver } from '@nestjs/graphql';
import { AgencyService } from '@/agency/agency.service';

@Resolver()
export class AgencyResolver {
    constructor(private readonly service: AgencyService) {}
}
