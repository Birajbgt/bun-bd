import { DataSource } from 'typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';

export async function checkDuplicatePnr(
    dataSource: DataSource,
    input: any
): Promise<{ isDuplicate: boolean; duplicateId: string | null }> {
    const { passengerdetail, flightdetails } = input;

    const normalizeFlightNumber = (num: string) => num.replace(/^0+/, '');
    const stripTimezone = (datetime: string) => datetime.substring(0, 19);

    const query = dataSource
        .getRepository(PnrEntity)
        .createQueryBuilder('pnr')
        .leftJoin('pnr.passengers', 'passenger')
        .leftJoin('pnr.flights', 'flight');

    if (passengerdetail?.length) {
        query.andWhere(
            `(passenger.firstname, passenger.lastname, passenger.dob, passenger.passportNumber) IN (:...passengerTuples)`,
            {
                passengerTuples: passengerdetail.map((p) => [p.firstName, p.lastName, p.dob, p.passportNumber]),
            }
        );
    }

    if (flightdetails?.length) {
        query.andWhere(
            `(flight.flightNumber, flight.departureAirport, flight.arrivalAirport, flight.departureDateTime) IN (:...flightTuples)`,
            {
                flightTuples: flightdetails.map((f) => [
                    normalizeFlightNumber(f.flightNumber),
                    f.originLocation,
                    f.destinationLocation,
                    stripTimezone(f.departureDateTime),
                ]),
            }
        );
    }

    const duplicate = await query.getOne();

    return {
        isDuplicate: !!duplicate,
        duplicateId: duplicate?.id || null,
    };
}
