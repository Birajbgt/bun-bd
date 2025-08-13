import { Entity, Column } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';
import { UserRole } from '@/common/enum/user.enum';
import { AssignedType, MarkupType } from '@/common/enum/pnr.enum';

@Entity('adminmarkup')
export class AdminMarkupEntity extends CommonEntity {
    @Column('enum', { enum: UserRole, name: 'markup_added_by_type' })
    markupAddedBy: UserRole;

    @Column('enum', { enum: MarkupType, name: 'markup_type' })
    markupType: MarkupType;

    @Column('decimal', { name: 'markup_value' })
    markupValue: number;

    @Column('enum', { enum: AssignedType, name: 'assigned_to' })
    assignedTo: AssignedType;
}
@Entity('agencymarkup')
export class AgencyMarkupEntity extends CommonEntity {
    @Column('enum', { enum: UserRole, name: 'markup_added_by_type' })
    markupAddedBy: UserRole;

    @Column('enum', { enum: MarkupType, name: 'markup_type' })
    markupType: MarkupType;

    @Column('decimal', { name: 'markup_value' })
    markupValue: number;

    @Column('char', { name: 'assigned_to_id', length: 32 })
    AgencyID: string;
}

@Entity('markuplimit')
export class MarkupLimitEntity extends CommonEntity {
    @Column('enum', { enum: UserRole, name: 'markup_added_by_type' })
    markupAddedBy: UserRole;

    @Column('enum', { enum: MarkupType, name: 'markup_type' })
    markupType: MarkupType;

    @Column('decimal', { name: 'markup_limit' })
    markupLimit: number;

    @Column('char', { name: 'assigned_to_id', length: 32 })
    AgencyID: string;
}
