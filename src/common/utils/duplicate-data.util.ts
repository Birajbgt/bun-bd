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

    const passengerConditions = input.passengers
        .map(
            (p, idx) =>
                `(passenger.firstName = :firstName${idx} 
              AND passenger.lastName = :lastName${idx} 
              AND passenger.dateOfBirth = :dob${idx} 
              AND passenger.passportNumber = :passport${idx})`
        )
        .join(' OR ');

    qb.andWhere(`(${passengerConditions})`);

    const passengerParams = Object.assign(
        {},
        ...input.passengers.map((p, idx) => ({
            [`firstName${idx}`]: p.firstName,
            [`lastName${idx}`]: p.lastName,
            [`dob${idx}`]: p.dateOfBirth,
            [`passport${idx}`]: p.passportNumber,
        }))
    );

    qb.setParameters(passengerParams);
    const flightConditions = input.flights
        .map(
            (f, idx) =>
                `(flight.flightNumber = :flightNumber${idx} 
        AND flight.departureAirport = :depAirport${idx} 
        AND flight.arrivalAirport = :arrAirport${idx} 
        AND flight.departureTime = :depTime${idx})`
        )
        .join(' OR ');

    const params = input.flights.reduce(
        (acc, f, idx) => {
            acc[`flightNumber${idx}`] = f.flightNumber;
            acc[`depAirport${idx}`] = f.departureAirport;
            acc[`arrAirport${idx}`] = f.arrivalAirport;
            acc[`depTime${idx}`] = f.departureTime;
            return acc;
        },
        {} as Record<string, any>
    );

    qb.groupBy('pnr.id')
        .having('COUNT(DISTINCT passenger.id) = :passengerCount', {
            passengerCount: input.passengers.length,
        })
        .andHaving('COUNT(DISTINCT flight.id) = :flightCount', {
            flightCount: input.flights.length,
        });

    const rows = await qb.getRawMany();

    return {
        isDuplicate: rows.length > 0,
        duplicateId: rows[0]?.pnr_id ?? null,
    };
}
