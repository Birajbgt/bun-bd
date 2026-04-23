import { Column, Entity } from 'typeorm';
import { Field, Float, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { UserRole } from '@/common/enum/user.enum';
import { TransactionStatementType } from '@/common/enum/statement.enum';

@Entity('ledger_entries')
@ObjectType()
export class LedgerEntity extends CommonEntity {
    @Column({ name: 'user_id', type: 'char', length: 32, nullable: false })
    userId: string;

    @Field(() => UserRole)
    @Column({ name: 'user_type', type: 'enum', enum: UserRole })
    userType: UserRole;

    @Field(() => TransactionStatementType)
    @Column({ type: 'enum', enum: TransactionStatementType })
    type: TransactionStatementType;

    @Field(() => Float)
    @Column({ type: 'decimal' })
    amount: number;

    @Field(() => String)
    @Column({ name: 'currency', type: 'varchar', length: 10 })
    currency: string;

    @Field(() => String)
    @Column('char', { name: 'context_id' })
    contextId: string;

    @Field(() => String)
    @Column('char', { name: 'medium' })
    medium: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 50 })
    status: string;
}
