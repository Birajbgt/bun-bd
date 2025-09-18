import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { UserRole } from '@/common/enum/user.enum';

@Entity('notifications')
@ObjectType()
export class NotificationEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Field(() => String)
    @Column({ type: 'text' })
    body: string;

    @Field(() => Boolean)
    @Column({ type: 'boolean', default: false })
    read: boolean;

    @Field(() => String)
    @Column({ name: 'user_id', type: 'varchar' })
    userId: string;

    @Field(() => UserRole)
    @Column({ type: 'enum', enum: UserRole })
    userType: UserRole;
}
