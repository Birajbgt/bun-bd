import { Column, Entity } from 'typeorm';
import { Field, ObjectType } from '@nestjs/graphql';
import { CommonEmailEntity } from '@/common/entities/common-email.entity';

@Entity('bulk_email_log')
@ObjectType()
export class BulkEmailEntity extends CommonEmailEntity {
    @Field(() => [String])
    @Column('text', { array: true, name: 'receiver_emails' })
    receiverEmails: string[];

    @Field(() => String)
    @Column({ type: 'varchar', name: 'sender_email' })
    senderEmail: string;
}
