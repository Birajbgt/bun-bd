import { Entity, Column } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity('pnr_taxes')
export class PnrTaxEntity extends CommonEntity {
    @Column('char', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column('jsonb', { name: 'tax_details', nullable: true })
    taxDetails?: Record<string, any>;
}
