import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrPassengerEntity } from '@/pnr-passenger/pnr-passenger.entity';
import { PnrTaxEntity } from '@/pnr-tax/pnr-tax.entity';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';
import { PnrBaggageDetailEntity } from '@/pnr-baggage/pnr-baggage.entity';
import { PnrContactDetailEntity } from '@/pnr-contact-person/pnr-contact-person.entity';

@Injectable()
export class PnrRepository {
    private readonly logger = new Logger(PnrRepository.name);
    constructor(private readonly dataSource: DataSource) {}

    async createFullPnr(data: {
        pnr: Partial<PnrEntity>;
        passengers?: Partial<PnrPassengerEntity>[];
        taxes?: Partial<PnrTaxEntity>[];
        flights?: Partial<PnrFlightDetailEntity>[];
        contact?: Partial<PnrContactDetailEntity>;
        baggage?: string[];
    }) {
        console.log(data);
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const pnrRepo = queryRunner.manager.getRepository(PnrEntity);
            const pnr = pnrRepo.create(data.pnr);
            const savedPnr = await pnrRepo.save(pnr);

            if (data.contact) {
                const contactRepo = queryRunner.manager.getRepository(PnrContactDetailEntity);
                const contact = contactRepo.create({ ...data.contact, pnrId: savedPnr.id });
                await contactRepo.save(contact);
            }

            if (data.passengers?.length) {
                const passengerRepo = queryRunner.manager.getRepository(PnrPassengerEntity);
                const passengers = data.passengers.map((passenger) =>
                    passengerRepo.create({ ...passenger, pnrId: savedPnr.id })
                );
                await passengerRepo.save(passengers);
            }

            if (data.taxes?.length) {
                const taxRepo = queryRunner.manager.getRepository(PnrTaxEntity);
                const taxes = data.taxes.map((tax) => taxRepo.create({ ...tax, pnrId: savedPnr.id }));
                await taxRepo.save(taxes);
            }

            if (data.flights?.length) {
                const flightRepo = queryRunner.manager.getRepository(PnrFlightDetailEntity);
                const flights = data.flights.map((flight) => flightRepo.create({ ...flight, pnrId: savedPnr.id }));
                await flightRepo.save(flights);
            }

            if (data.baggage?.length) {
                const baggageRepo = queryRunner.manager.getRepository(PnrBaggageDetailEntity);
                const baggageEntities = data.baggage.map((detail) =>
                    baggageRepo.create({ pnrId: savedPnr.id, detail })
                );
                await baggageRepo.save(baggageEntities);
            }

            await queryRunner.commitTransaction();
            return savedPnr;
        } catch (error) {
            this.logger.error('PNR creation failed:', error);
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
    async createPnr(data: Partial<PnrEntity>): Promise<PnrEntity> {
        try {
            const pnrRepo = this.dataSource.getRepository(PnrEntity);
            const pnr = pnrRepo.create(data);
            return await pnrRepo.save(pnr);
        } catch (error) {
            this.logger.error('Error creating PNR:', error);
            throw error;
        }
    }
}
