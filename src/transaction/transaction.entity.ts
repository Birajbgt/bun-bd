import { Column, Entity } from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { PaymentGateway, TransactionStatus, TransactionType } from './transaction.enums';
import { CommonEntity } from '@/common/entities/common.entity';
import { UserRole } from '@/common/enum/user.enum';

@Entity('transactions')
@ObjectType()
export class TransactionEntity extends CommonEntity {
    @Column({ type: 'enum', enum: TransactionStatus, default: TransactionStatus.INITIATED })
    @Field(() => TransactionStatus)
    status: TransactionStatus;

    @Column({ type: 'float' })
    @Field(() => Number)
    amount: number;

    @Column({ type: 'varchar', length: 3 })
    @Field(() => String)
    currency: string;

    @Column({ type: 'enum', enum: PaymentGateway })
    @Field(() => PaymentGateway)
    gateway: PaymentGateway;

    @Column({ type: 'enum', enum: TransactionType })
    @Field(() => TransactionType)
    transactionType: TransactionType;

    @Column({ name: 'context_id', type: 'varchar' })
    @Field(() => String)
    contextId: string; // e.g., PNR locator

    @Column({ name: 'user_id', type: 'uuid' })
    @Field(() => String)
    userId: string;

    @Field(() => UserRole)
    @Column({ name: 'user_role', type: 'enum', enum: UserRole })
    userRole: UserRole;

    @Field(() => String, { nullable: true })
    @Column({ name: 'screen_shot_URL', type: 'varchar', nullable: true })
    screenshotURL: string;

    @Field(() => ID)
    @Column({ name: 'txn_id', type: 'char', length: 20, unique: true })
    txnID: string;

    @Field(() => Boolean, { defaultValue: false })
    @Column({ name: 'is_refunded', type: 'boolean', default: false })
    isRefunded: boolean;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'refund_charge', type: 'float', nullable: true })
    refundCharge?: number;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'refunded_amount', type: 'float', nullable: true })
    refundedAmount?: number;

    @Field(() => String, { nullable: true })
    @Column({ name: 'refund_note', type: 'text', nullable: true })
    refundNote?: string;

    @Field(() => Number, { nullable: true })
    @Column({ name: 'refunded_at', type: 'bigint', nullable: true })
    refundedAt?: number;
}
