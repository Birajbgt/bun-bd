import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class PnrRepository {
    private readonly logger = new Logger(PnrRepository.name);
    constructor(private readonly dataSource: DataSource) {}
    async createPnrTaxes(input) {
        try {
            const pnrRepo = this.dataSource.getRepository('pnr_taxes');
            const pnr = pnrRepo.create(input);
            await pnrRepo.save(pnr);
            return pnr;
        } catch (e) {
            this.logger.error('Error creating pnr taxes:', e);
            throw e;
        }
    }
    async createPnr(input) {
        try {
            const pnrRepo = this.dataSource.getRepository('pnr');
            const pnr = pnrRepo.create(input);
            await pnrRepo.save(pnr);
            return pnr;
        } catch (e) {
            this.logger.error('Error creating pnr:', e);
        }
    }

    async createPnrPassengers(input) {
        try {
            const pnrRepo = this.dataSource.getRepository('pnr_passengers');
            const pnr = pnrRepo.create(input);
            await pnrRepo.save(pnr);
            return pnr;
        } catch (e) {
            this.logger.error('Error creating pnr passengers:', e);
        }
    }

    async runAll(inputTaxes, inputPnr, inputPassengers) {
        try {
            const [result1, result2, result3] = await Promise.all([
                this.createPnrTaxes(inputTaxes),
                this.createPnr(inputPnr),
                this.createPnrPassengers(inputPassengers),
            ]);
            return { result1, result2, result3 };
        } catch (error) {
            this.logger.error('One of the operations failed:', error);
            throw error;
        }
    }
}
//aauta join banayara garnu parcha