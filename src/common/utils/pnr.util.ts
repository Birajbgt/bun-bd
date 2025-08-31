import { DataSource, Repository } from 'typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { PnrPassengerEntity } from '@/pnr-passenger/pnr-passenger.entity';
import { PnrFlightDetailEntity } from '@/pnr-flight-details/pnr-flight-details.entity';
import { PnrContactDetailEntity } from '@/pnr-contact-person/pnr-contact-person.entity';
import { PnrPriceEntity } from '@/pnr-price/pnr-price.entity';
import { PnrBaggageDetailEntity } from '@/pnr-baggage/pnr-baggage.entity';
import { PnrTaxEntity } from '@/pnr-tax/pnr-tax.entity';
import { processBaggageDetails } from '@/common/utils/baggage.util';

export async function PnrUtil(pnrNumber: string, pnrRepository: Repository<PnrEntity>): Promise<string | null> {
    const pnr = await pnrRepository.findOne({
        where: { pnrNumber },
        select: ['id'],
    });

    return pnr?.id || null;
}

export async function PNRBookingsUtil(
    pnrNumber: string,
    pnrRepository: Repository<PnrEntity>,
    status: PnrStatus
): Promise<PnrEntity> {
    const pnr = await pnrRepository.findOne({ where: { pnrNumber } });

    if (!pnr) {
        throw new Error(`PNR not found for number: ${pnrNumber}`);
    }

    pnr.status = status;
    await pnrRepository.save(pnr);
    return pnr;
}

export function cleanArray<T extends { id?: any; createdAt?: any; updatedAt?: any; pnrId?: any }>(
    arr: T[]
): Omit<T, 'id' | 'createdAt' | 'updatedAt' | 'pnrId'>[] {
    return arr.map((item) => {
        const copy = { ...item };
        delete copy.id;
        delete copy.createdAt;
        delete copy.updatedAt;
        delete copy.pnrId;
        return copy;
    });
}

export type PnrJoined = PnrEntity & {
    passengers?: PnrPassengerEntity[];
    flights?: PnrFlightDetailEntity[];
    contactDetails: PnrContactDetailEntity | null;
    price?: PnrPriceEntity | null;
    baggageDetails?: PnrBaggageDetailEntity[];
    taxes?: PnrTaxEntity[];
    baggage?: any;
};

export async function buildPnrQuery(
    dataSource: DataSource,
    { userId, agentIds, limit, offset }: { userId?: string; agentIds?: string[]; limit: number; offset: number }
): Promise<PnrJoined[]> {
    const qb = dataSource
        .getRepository(PnrEntity)
        .createQueryBuilder('pnr')
        .leftJoinAndMapMany('pnr.passengers', 'pnr_passengers', 'passengers', 'passengers.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.flights', 'pnr_flight_details', 'flights', 'flights.pnr_id = pnr.id')
        .leftJoinAndMapOne('pnr.contactDetails', 'pnr_contact_details', 'contact', 'contact.pnr_id = pnr.id')
        .leftJoinAndMapOne('pnr.price', 'pnr_price', 'price', 'price.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.baggageDetails', 'pnr_baggage_details', 'baggage', 'baggage.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.taxes', 'pnr_taxes', 'taxes', 'taxes.pnr_id = pnr.id')
        .take(limit)
        .skip(offset)
        .orderBy('pnr.createdAt', 'DESC');

    if (userId) {
        qb.where('pnr.user_id = :userId', { userId });
    } else if (agentIds?.length) {
        qb.where('pnr.user_id IN (:...agentIds)', { agentIds });
    }

    return (await qb.getMany()) as PnrJoined[];
}

export function cleanPnr(result: PnrJoined, user?: any): PnrJoined {
    if (result.baggageDetails) {
        result.baggage = processBaggageDetails(result.baggageDetails);
        delete result.baggageDetails;
    }

    if (result?.flights?.length) {
        result.flights = result.flights.map(({ id, createdAt, updatedAt, pnrId, ...rest }) => rest);
    }

    if (result?.contactDetails) {
        const { id, createdAt, updatedAt, pnrId, ...cleanContact } = result.contactDetails;
        result.contactDetails = cleanContact;
    }

    if (result?.price) {
        const { id, createdAt, updatedAt, pnrId, ...cleanPrice } = result.price;
        result.price = cleanPrice;
    }

    if (result?.passengers?.length) {
        result.passengers = result.passengers.map(({ id, createdAt, updatedAt, pnrId, ...rest }) => rest);
    }

    if (result?.taxes?.length) {
        const rawTaxes = result.taxes as Array<any>;
        const cleaned = rawTaxes.map((t) => ({ ...(t?.taxDetails || {}) }));

        const role: string | undefined = user?.role;
        const isAdmin = role === 'ADMIN' || role === 'SUBADMIN' || role === 'SUPER_ADMIN';
        const isAgent = role === 'AGENT';

        if (!role || role === 'USER') {
            delete result.taxes;
        } else if (isAgent) {
            const filtered = cleaned.map((detail) => {
                if (!detail || typeof detail !== 'object') return detail;
                const copy: any = { ...detail };
                delete copy.individualAdminMarkup;
                delete copy.totalAdminMarkupForThisPaxType;
                delete copy.individualMarkup;
                delete copy.totalMarkupForThisPaxType;
                return copy;
            });
            result.taxes = filtered;
        } else if (isAdmin) {
            result.taxes = cleaned;
        } else {
            delete result.taxes;
        }
    }

    return result;
}
