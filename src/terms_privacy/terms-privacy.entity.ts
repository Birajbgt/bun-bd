import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';
import { ConditionsEnum } from '@/common/enum/conditions.enum';

@Entity('terms_privacy')
export class TermsPrivacy extends CommonEntity {
    @Column({
        type: 'varchar',
        enum: ConditionsEnum,
        nullable: false,
    })
    assign: ConditionsEnum;

    @Column({
        type: 'text',
        nullable: false,
    })
    text: string;
}
