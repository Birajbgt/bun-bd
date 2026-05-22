import { Entity, Column } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';
import { UserRole } from '@/common/enum/user.enum';
import { PnrStatus, TicketStatus, TripType } from '@/common/enum/pnr.enum';

@Entity('pnrs')
export class PnrEntity extends CommonEntity {
    @Column('enum', { enum: UserRole, name: 'booked_by_type' })
    bookedByType: UserRole;

    @Column('char', { name: 'booked_by_id', length: 32, nullable: true })
    bookedById?: string;

    @Column('boolean', { name: 'is_paid', default: false })
    isPaid: boolean;

    @Column('enum', { enum: PnrStatus, name: 'status', default: PnrStatus.ACTIVE })
    status: PnrStatus;

    @Column('varchar', { name: 'pnr_number', length: 10 })
    pnrNumber: string;

    @Column('varchar', { name: 'airline_pnr_number', length: 10, nullable: true })
    airlinePnrNumber: string;

    @Column('enum', { enum: TripType, name: 'trip_type' })
    tripType: TripType;

    @Column('bigint', { name: 'last_ticketing_date', nullable: true })
    lastTicketingDate: number;

    @Column({ name: 'ticket_url', type: 'varchar', nullable: false, default: '' })
    ticketUrl: string;

    @Column({ name: 'invoice_url', type: 'varchar', nullable: false, default: '' })
    invoiceUrl: string;

    @Column('enum', { enum: TicketStatus, name: 'ticket_status', nullable: true })
    ticketStatus: TicketStatus;

    @Column({ type: 'varchar', name: 'given_ttl', nullable: true })
    givenTtl?: string;

    @Column({ type: 'varchar', name: 'pnr_ttl', nullable: true })
    pnrTtl?: string;
}
