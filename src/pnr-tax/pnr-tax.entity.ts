import { Entity, Column } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity('pnr_taxes')
export class PnrTaxEntity extends CommonEntity {
    @Column('char', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column('decimal', { name: 'amount', precision: 10, scale: 2, nullable: true })
    amount?: string;

    @Column('varchar', { name: 'tax_code', length: 10, nullable: true })
    taxCode?: string;

    @Column('varchar', { name: 'tax_name', length: 100, nullable: true })
    taxName?: string;

    @Column('varchar', { name: 'ticketing_tax_code', length: 10, nullable: true })
    ticketingTaxCode?: string;
}
