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

    @Field(() => Boolean, { defaultValue: false })
    @Column({ name: 'is_reversed', type: 'boolean', default: false })
    isReversed: boolean;

    @Field(() => String, { nullable: true })
    @Column({ name: 'reversed_by_entry_id', type: 'varchar', nullable: true })
    reversedByEntryId?: string; // points to the reversal ledger entry id

    @Field(() => String, { nullable: true })
    @Column({ name: 'reversal_of_entry_id', type: 'varchar', nullable: true })
    reversalOfEntryId?: string; // set on the NEW reversal entry, points back to original

    @Field(() => String, { nullable: true })
    @Column({ name: 'reversal_note', type: 'text', nullable: true })
    reversalNote?: string;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'reversed_at', type: 'bigint', nullable: true })
    reversedAt?: number;
}
