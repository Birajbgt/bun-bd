import { Column, Entity } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity('pnr_passengers')
export class PnrPassengerEntity extends CommonEntity {
    @Column('char', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column('varchar', { name: 'first_name', length: 50 })
    firstName: string;

    @Column('varchar', { name: 'middle_name', length: 50, nullable: true })
    middleName?: string;

    @Column('varchar', { name: 'last_name', length: 50 })
    lastName: string;

    @Column('varchar', { name: 'passenger_type', length: 3 })
    passengerType: 'ADT' | 'CNN' | 'INF' | 'LBR' | 'STU';

    @Column('varchar', { name: 'gender', length: 1 })
    gender: 'M' | 'F' | 'U';

    @Column('bigint', { name: 'date_of_birth' })
    dateOfBirth: number;

    @Column('varchar', { name: 'nationality', length: 3, nullable: false })
    nationality: string;

    @Column('varchar', { name: 'passport_number', length: 20 })
    passportNumber: string;

    @Column('bigint', { name: 'passport_expire' })
    passportExpire: number;
}
