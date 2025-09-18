import { CommonEntity } from '@/common/entities/common.entity';
import { Column, Entity } from 'typeorm';

@Entity('ticket')
export class TicketEntity extends CommonEntity {
    @Column('varchar', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column('varchar', { name: 'ticket_number', length: 32 })
    ticketNumber: string;

    @Column('varchar', { name: 'local_issue_time', length: 32 })
    localIssueDateTime: string;

    @Column('varchar', { name: 'first_name', length: 64 })
    firstName: string;

    @Column('varchar', { name: 'middle_name', length: 64, nullable: true })
    middleName: string | null;

    @Column('varchar', { name: 'last_name', length: 64 })
    lastName: string;

    @Column('varchar', { name: 'currency_code', length: 3 })
    currencyCode: string;

    @Column('int', { name: 'total_amount' })
    totalAmount: number;
}
