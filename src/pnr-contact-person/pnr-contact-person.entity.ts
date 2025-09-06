import { Column, Entity } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity('pnr_contact_details')
export class PnrContactDetailEntity extends CommonEntity {
    @Column('char', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column('varchar', { name: 'first_name', length: 50 })
    firstName: string;

    @Column('varchar', { name: 'middle_name', length: 50, nullable: true })
    middleName?: string;

    @Column('varchar', { name: 'last_name', length: 50 })
    lastName: string;

    @Column('varchar', { name: 'phone', length: 20 })
    phone: string;

    @Column('varchar', { name: 'email', length: 100 })
    email: string;
}
