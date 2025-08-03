import { Column, Entity } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity('pnr_baggage_details')
export class PnrBaggageDetailEntity extends CommonEntity {
    @Column('char', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column('jsonb', { name: 'detail' })
    detail: Record<string, any>;
}
