import { Injectable, Logger } from '@nestjs/common';
import { CreateHeliPackageRequest } from '@/heli/heli.schema';
import { HeliRepository } from '@/heli/heli.repository';

@Injectable()
export class HeliService {
    private readonly logger = new Logger(HeliService.name);

    constructor(private readonly repo: HeliRepository) {}
    async createHeliPackage(input: CreateHeliPackageRequest) {
        try {
            return await this.repo.createHeliPackage(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
