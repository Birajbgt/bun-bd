import { DataSource } from 'typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrPassengerEntity } from '@/pnr-passenger/pnr-passenger.entity';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';

export async function checkDuplicatePnr(
    dataSource: DataSource,
    input: {
        passengers: {
            firstName: string;
            lastName: string;
            dateOfBirth: number;
            passportNumber: string;
        }[];
        flights: {
            flightNumber: string;
            departureAirport: string;
            arrivalAirport: string;
            departureTime: number;
        }[];
    }
) {
    const qb = dataSource
        .getRepository(PnrEntity)
        .createQueryBuilder('pnr')
        .innerJoin(PnrPassengerEntity, 'passenger', 'passenger.pnrId = pnr.id')
        .innerJoin(PnrFlightDetailEntity, 'flight', 'flight.pnrId = pnr.id');


    qb.andWhere(
        input.passengers
            .map(
                (p, idx) =>
                    `(passenger.firstName = :firstName${idx} AND passenger.lastName = :lastName${idx} AND passenger.dateOfBirth = :dob${idx} AND passenger.passportNumber = :passport${idx})`
            )
            .join(' OR '),
        Object.assign(
            {},
            ...input.passengers.map((p, idx) => ({
                [`firstName${idx}`]: p.firstName,
                [`lastName${idx}`]: p.lastName,
                [`dob${idx}`]: p.dateOfBirth,
                [`passport${idx}`]: p.passportNumber,
            }))
        )
    );

    qb.andWhere(
        input.flights
            .map(
                (f, idx) =>
                    `(flight.flightNumber = :flightNumber${idx} AND flight.departureAirport = :depAirport${idx} AND flight.arrivalAirport = :arrAirport${idx} AND flight.departureTime = :depTime${idx})`
            )
            .join(' OR '),
        Object.assign(
            {},
            ...input.flights.map((f, idx) => ({
                [`flightNumber${idx}`]: f.flightNumber.replace(/^0+/, ''),
                [`depAirport${idx}`]: f.departureAirport,
                [`arrAirport${idx}`]: f.arrivalAirport,
                [`depTime${idx}`]: f.departureTime,
            }))
        )
    );

    const duplicate = await qb.getOne();
    return {
        isDuplicate: !!duplicate,
        duplicateId: duplicate?.id || null,
    };
}
