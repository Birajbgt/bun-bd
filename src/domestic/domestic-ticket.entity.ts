import { Field, ID, ObjectType } from '@nestjs/graphql';
import { CommonEntity } from '../common/entities/common.entity';
import { Column, Entity } from 'typeorm';

@ObjectType()
@Entity('domestic_ticket')
export class DomesticTicketEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', name: 'ticket_number', length: 50 })
    ticketNumber: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'pnr_number', length: 20 })
    pnrNumber: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 10 })
    airline: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 10 })
    title: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 10 })
    gender: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'first_name', length: 50 })
    firstName: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'last_name', length: 50 })
    lastName: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'pax_type', length: 20 })
    paxType: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 10 })
    nationality: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'issue_from', length: 100, nullable: true })
    issueFrom?: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'agency_name', length: 100, nullable: true })
    agencyName?: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'issue_date', length: 20, nullable: true })
    issueDate?: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'issue_by', length: 20, nullable: true })
    issueBy?: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'flight_no', length: 20 })
    flightNo: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'flight_date', length: 20 })
    flightDate: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 10 })
    departure: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'flight_time', length: 10 })
    flightTime: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 10 })
    arrival: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'arrival_time', length: 10 })
    arrivalTime: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 20 })
    sector: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'class_code', length: 5 })
    classCode: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 10, default: 'NPR' })
    currency: string;

    @Field(() => Number)
    @Column({ type: 'int' })
    fare: number;

    @Field(() => Number)
    @Column({ type: 'int' })
    surcharge: number;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'tax_currency', length: 10, default: 'NPR' })
    taxCurrency: string;

    @Field(() => Number)
    @Column({ type: 'int' })
    tax: number;

    @Field(() => Number)
    @Column({ type: 'int', name: 'commission_amount' })
    commissionAmount: number;

    @Field(() => String)
    @Column({ type: 'varchar', length: 20, nullable: true })
    refundable?: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'reporting_time', length: 100, nullable: true })
    reportingTime?: string;

    @Field(() => String)
    @Column({ type: 'varchar', name: 'free_baggage', length: 100, nullable: true })
    freeBaggage?: string;

    @Field(() => Number)
    @Column({ type: 'int', name: 'total_fare' })
    totalFare: number;
}