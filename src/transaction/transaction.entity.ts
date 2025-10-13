import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { PaymentGateway, TransactionStatus, TransactionType } from './transaction.enums';
import { CommonEntity } from '@/common/entities/common.entity';
import { UserRole } from '@/common/enum/user.enum';

@Entity('transactions')
@ObjectType()
export class TransactionEntity extends CommonEntity {
    @Column({ name: 'gateway_transaction_id', type: 'varchar', unique: true })
    @Field(() => String)
    gatewayTransactionId: string;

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
}
