import { Entity, Column } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity('pnr_flight_details')
export class PnrFlightDetailEntity extends CommonEntity {
    @Column('char', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column('varchar', { name: 'airline', length: 10 })
    airline: string;

    @Column('varchar', { name: 'flight_number', length: 10 })
    flightNumber: string;

    @Column('varchar', { name: 'departure_airport', length: 3 })
    departureAirport: string;

    @Column('varchar', { name: 'arrival_airport', length: 3 })
    arrivalAirport: string;

    @Column('bigint', { name: 'departure_time' })
    departureTime: number;

    @Column('bigint', { name: 'arrival_time' })
    arrivalTime: number;

    @Column('varchar', { name: 'aircraft_type', length: 20, nullable: true })
    aircraftType?: string;

    @Column('varchar', { name: 'booking_class', length: 5, nullable: true })
    bookingClass?: string;
}
