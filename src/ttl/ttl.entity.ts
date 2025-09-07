import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';
import { TtlUserRole } from '@/common/enum/pnr.enum';

@Entity('ttl')
export class TtlEntity extends CommonEntity {
    @Column('enum', { enum: TtlUserRole, name: 'assigned_to' })
    assignedTo: TtlUserRole;

    @Column('char', { name: 'agency_id', length: 32, nullable: true })
    agencyId?: string;

    @Column('bigint', { name: 'time_limit' })
    timeLimit: number;
}
