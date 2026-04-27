import { Column, Entity } from 'typeorm';
import { Field, Float, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { UserRole } from '@/common/enum/user.enum';
import { TransactionStatementType } from '@/common/enum/statement.enum';
import { PaymentGateway, TransactionType } from '@/transaction/transaction.enums';

@Entity('ledger_entries')
@ObjectType()
export class LedgerEntity extends CommonEntity {
    @Field(() => String)
    @Column({ name: 'user_id', type: 'uuid', nullable: false })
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
    @Column('text', { name: 'context_id' })
    contextId: string;

    @Field(() => String)
    @Column({ name: 'medium', type: 'enum', enum: PaymentGateway })
    medium: PaymentGateway;

    @Field(() => String)
    @Column({ type: 'varchar', length: 50 })
    status: string;

    @Column({
        name: 'transaction_type',
        type: 'enum',
        enum: TransactionType,
        nullable: true,
    })
    @Field(() => TransactionType, { nullable: true })
    transactionType?: TransactionType;

    @Column({ name: 'transaction_reference_id', type: 'varchar', nullable: true })
    referenceId: string;
}
