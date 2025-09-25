import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrPassengerEntity } from '@/pnr-passenger/pnr-passenger.entity';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';
import { DataSource } from 'typeorm';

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
    console.log('checkDuplicatePnr', input);
    const qb = dataSource
        .getRepository(PnrEntity)
        .createQueryBuilder('pnr')
        .innerJoin(PnrPassengerEntity, 'passenger', 'passenger.pnrId = pnr.id')
        .innerJoin(PnrFlightDetailEntity, 'flight', 'flight.pnrId = pnr.id')
        .groupBy('pnr.id')
        .having('COUNT(DISTINCT passenger.id) = :passengerCount', {
            passengerCount: input.passengers.length,
        })
        .andHaving('COUNT(DISTINCT flight.id) = :flightCount', {
            flightCount: input.flights.length,
        });

    const candidates = await qb.getMany();

    const duplicate = candidates.find((pnr) => {
        const passengers = (pnr as any).passengers ?? [];
        const flights = (pnr as any).flights ?? [];

        const passengerMatch = input.passengers.every((p) =>
            passengers.some(
                (dbP) =>
                    dbP.firstName === p.firstName &&
                    dbP.lastName === p.lastName &&
                    dbP.dateOfBirth === p.dateOfBirth &&
                    dbP.passportNumber === p.passportNumber
            )
        );

        const flightMatch = input.flights.every((f) =>
            flights.some(
                (dbF) =>
                    dbF.flightNumber.replace(/^0+/, '') === f.flightNumber.replace(/^0+/, '') &&
                    dbF.departureAirport === f.departureAirport &&
                    dbF.arrivalAirport === f.arrivalAirport &&
                    dbF.departureTime === f.departureTime
            )
        );

        return passengerMatch && flightMatch;
    });

    return {
        isDuplicate: !!duplicate,
        duplicateId: duplicate?.id || null,
    };
}
