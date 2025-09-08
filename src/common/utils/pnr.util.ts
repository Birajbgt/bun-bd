import { DataSource, Repository } from 'typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { processBaggageDetails } from '@/common/utils/baggage.util';
import { processTaxesByRole } from '@/common/utils/taxes.util';
import { processPriceByRole } from '@/common/utils/price.util';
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

export async function buildPnrQuery(
    dataSource: DataSource,
    {
        userId,
        agentIds,
        limit,
        offset,
        isAdmin,
        filters,
    }: {
        userId?: string;
        agentIds?: string[];
        limit?: number;
        offset?: number;
        isAdmin?: boolean;
        filters?: {
            pnrId?: string;
            status?: string;
            createdAt?: bigint;
            departureDate?: bigint;
            paymentStatus?: boolean;
        };
    }
) {
    const take = Number(limit ?? 10);
    const skip = Number(offset ?? 0);

    if (isNaN(take)) {
        throw new Error(`Invalid "limit" value: ${limit}`);
    }

    if (isNaN(skip)) {
        throw new Error(`Invalid "offset" value: ${offset}`);
    }
    const qb = dataSource
        .getRepository(PnrEntity)
        .createQueryBuilder('pnr')
        .leftJoinAndMapMany('pnr.passengers', 'pnr_passengers', 'passengers', 'passengers.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.flights', 'pnr_flight_details', 'flights', 'flights.pnr_id = pnr.id')
        .leftJoinAndMapOne('pnr.contactDetails', 'pnr_contact_details', 'contact', 'contact.pnr_id = pnr.id')
        .leftJoinAndMapOne('pnr.price', 'pnr_price', 'price', 'price.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.baggageDetails', 'pnr_baggage_details', 'baggage', 'baggage.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.taxes', 'pnr_taxes', 'taxes', 'taxes.pnr_id = pnr.id')
        .take(take)
        .skip(skip)
        .orderBy('pnr.createdAt', 'DESC');
    if (!isAdmin) {
        if (userId) {
            qb.where('pnr.booked_by_id = :userId', { userId });
        } else if (agentIds?.length) {
            qb.where('pnr.booked_by_id IN (:...agentIds)', { agentIds });
        }
    }

    qb.leftJoinAndMapOne(
        'pnr.creatorUser',
        'users',
        'creatorUser',
        'creatorUser.id = pnr.booked_by_id'
    )
        .leftJoinAndMapOne(
            'pnr.creatorAgent',
            'agents',
            'creatorAgent',
            'creatorAgent.id = pnr.booked_by_id'
        )
        .leftJoinAndMapOne('creatorAgent.agency', 'agencies', 'agency', 'agency.id = creatorAgent.agency_id');

    qb.leftJoinAndMapMany('pnr.tickets', 'ticket', 'pnr_ticket', 'pnr_ticket.pnr_id = pnr.id');

    if (filters) {
        if (filters.pnrId) {
            qb.andWhere('pnr.pnr_number = :pnrId', { pnrId: filters.pnrId });
        }
        if (filters.status) {
            qb.andWhere('pnr.status = :status', { status: filters.status });
        }
        if (filters?.createdAt) {
            qb.andWhere('pnr.created_at = :createdAt', { createdAt: filters.createdAt });
        }

        if (filters?.departureDate) {
            qb.andWhere('pnr.departure_date = :departureDate', { departureDate: filters.departureDate });
        }
        if (filters.paymentStatus !== undefined) {
            qb.andWhere('pnr.isPaid = :isPaid', { isPaid: filters.paymentStatus });
        }
    }
    if (filters?.pnrId) {
        const data = await qb.getOne();

        return { data: data ? [data] : [], count: data ? 1 : 0 };
    } else {
        const [data, count] = await qb.take(take).skip(skip).getManyAndCount();
        return { data, count };
    }
}

export function cleanPnr(results: any, user?: any) {
    const result = { ...results };

    if (result.creatorUser || result.creatorAgent) {
        result.creator = result.creatorUser || result.creatorAgent;
        delete result.creatorUser;
        delete result.creatorAgent;
    }

    if (result.baggageDetails) {
        result.baggageDetails = processBaggageDetails(result.baggageDetails);
    }

    if (result?.flights?.length) {
        result.flights = result.flights.map(({ id, createdAt, updatedAt, pnrId, ...rest }) => rest);
    }

    if (result?.contactDetails) {
        const { id, createdAt, updatedAt, pnrId, ...cleanContact } = result.contactDetails;
        result.contactDetails = cleanContact;
    }
    if (result?.price) {
        result.price = processPriceByRole(result.price, user?.role);
    }
    if (result?.passengers?.length) {
        result.passengers = result.passengers.map(({ id, createdAt, updatedAt, pnrId, ...rest }) => rest);
    }

    if (result?.taxes) {
        result.taxes = processTaxesByRole(result.taxes, user?.role);
    }
    if (result?.creator) {
        result.creator = processCreatorByRole(result.creator, user?.role);
    }
    return result;
}

export function processCreatorByRole(user: any, userRole?: string) {
    if (!user) return undefined;

    const isAdmin = userRole === 'ADMIN' || userRole === 'SUBADMIN' || userRole === 'SUPER_ADMIN';
    const isAgent = userRole === 'AGENT';
    const isAgency = userRole === 'AGENCY';

    if (!userRole || userRole === 'USER') {
        return filterUserCreator(user);
    } else if (isAgent) {
        return filterAgentCreator(user);
    } else if (isAdmin) {
        return filterAdminCreator(user);
    } else if (isAgency) {
        return filterAgencyCreator(user);
    } else {
        return undefined;
    }
}

function filterUserCreator(user) {
    return {
        firstName: user.firstName,
        middleName: user.middleName,
        lastName: user.lastName,
        id: user.id,
    };
}

function filterAdminCreator(user) {
    return {
        firstName: user.firstName,
        middleName: user.middleName,
        lastName: user.lastName,
        id: user.id,
    };
}

function filterAgencyCreator(user) {
    return {
        firstName: user.firstName,
        middleName: user.middleName,
        lastName: user.lastName,
        id: user.id,
    };
}

function filterAgentCreator(user) {
    return {
        firstName: user.firstName,
        middleName: user.middleName,
        lastName: user.lastName,
        id: user.id,
    };
}