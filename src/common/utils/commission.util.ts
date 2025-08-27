import { DataSource } from 'typeorm';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';
import { Commission } from '@/commission/commission.entity';

export const getCommissionFromPNR = async (
    pnrNumber: string,
    dataSource: DataSource,
    pnrRepository: { checkFlight: (pnrNumber: string) => Promise<PnrFlightDetailEntity[]> }
): Promise<number> => {
    try {
        const flightDetails = await pnrRepository.checkFlight(pnrNumber);
        const flightDetail = flightDetails?.[0];
        if (!flightDetail) return 0;

        const originAirport = flightDetail.departureAirport;
        const airlineUsed = flightDetail.airline;

        const commissionRepo = dataSource.getRepository(Commission);
        const commissionForAirline = await commissionRepo.findOne({ where: { airline: airlineUsed } });
        if (!commissionForAirline) return 0;

        if (
            originAirport === 'KTM' &&
            commissionForAirline.ktmOriginPercentage !== null &&
            commissionForAirline.ktmOriginPercentage !== undefined
        ) {
            return commissionForAirline.ktmOriginPercentage;
        }

        return commissionForAirline.commissionPercentage ?? 0;
    } catch (error) {
        console.error('Error in getCommissionFromPNR:', error);
        return 0;
    }
};
