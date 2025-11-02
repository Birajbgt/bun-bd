import { Injectable, Logger } from '@nestjs/common';
import { CreateHeliPackageRequest } from '@/heli/heli.schema';
import { HeliRepository } from '@/heli/heli.repository';
import { Contact } from '@/contact/contact.entity';
import { HeliPackage } from '@/heli/entity/heli.entity';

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
    async getById(id: string): Promise<HeliPackage | null> {
        try {
            return await this.repo.getById(id);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    async getAll(limit: number, offset: number): Promise<{ packages: HeliPackage[]; total: number }> {
        try {
            return await this.repo.getAll(limit, offset);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
