import { DataSource, Repository } from 'typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrStatus, TicketStatus } from '@/common/enum/pnr.enum';
import { processBaggageDetails } from '@/common/utils/baggage.util';
import { processTaxesByRole } from '@/common/utils/taxes.util';
import { processPriceByRole } from '@/common/utils/price.util';
import { getAirlineName } from '@/common/utils/airline.util';
import { getAirportName } from '@/common/utils/airport.util';
import { parseStringPromise } from 'xml2js';
import { UserRole } from '../enum/user.enum';
import { PnrService } from '@/pnr/pnr.service';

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
    if (status === PnrStatus.BOOKED) {
        pnr.ticketStatus = TicketStatus.BOOKED;
    }
    if (status === PnrStatus.CANCELLED) {
        pnr.ticketStatus = TicketStatus.CANCELLED;
    }
    await pnrRepository.save(pnr);
    return pnr;
}

export async function PNRTicketBookingsUtil(
    pnrNumber: string,
    pnrRepository: Repository<PnrEntity>,
    ticketStatus: TicketStatus
): Promise<PnrEntity> {
    const pnr = await pnrRepository.findOne({ where: { pnrNumber } });

    if (!pnr) {
        throw new Error(`PNR not found for number: ${pnrNumber}`);
    }
    pnr.ticketStatus = ticketStatus;

    if (ticketStatus === TicketStatus.BOOKED) {
        pnr.status = PnrStatus.BOOKED;
    }
    if (ticketStatus === TicketStatus.CANCELLED) {
        pnr.status = PnrStatus.CANCELLED;
    }
    await pnrRepository.save(pnr);
    return pnr;
}

type PaymentUpdates = {
    status: PnrStatus;
    isPaid: boolean;
};

export async function PNRUpdateUtil(
    pnrNumber: string,
    pnrRepository: Repository<PnrEntity>,
    updates: Partial<PaymentUpdates>
) {
    const pnr = await pnrRepository.findOne({ where: { pnrNumber } });

    if (!pnr) {
        throw new Error(`PNR not found for number: ${pnrNumber}`);
    }

    Object.entries(updates).forEach(([key, value]) => {
        pnr[key] = value;
    });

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
        isAdmin = false,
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
            issuer?: string;
        };
    }
) {
    const qb = dataSource
        .getRepository(PnrEntity)
        .createQueryBuilder('pnr')
        .leftJoinAndMapMany('pnr.passengers', 'pnr_passengers', 'passengers', 'passengers.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.flights', 'pnr_flight_details', 'flights', 'flights.pnr_id = pnr.id')
        .leftJoinAndMapOne('pnr.contactDetails', 'pnr_contact_details', 'contact', 'contact.pnr_id = pnr.id')
        .leftJoinAndMapOne('pnr.price', 'pnr_price', 'price', 'price.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.baggageDetails', 'pnr_baggage_details', 'baggage', 'baggage.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.taxes', 'pnr_taxes', 'taxes', 'taxes.pnr_id = pnr.id')
        .leftJoinAndMapMany('pnr.tickets', 'ticket', 'pnr_ticket', 'pnr_ticket.pnr_id = pnr.id')
        .leftJoinAndMapOne(
            'pnr.settlement_tickets',
            'settlement_tickets',
            'settlement',
            'settlement.pnr_id = pnr.pnr_number'
        )
        .orderBy('pnr.createdAt', 'DESC');
    if (limit !== undefined) {
        qb.take(limit);
    }

    if (offset !== undefined) {
        qb.skip(offset);
    }
    if (!isAdmin) {
        if (userId) qb.where('pnr.booked_by_id = :userId', { userId });
        else if (agentIds?.length) qb.where('pnr.booked_by_id IN (:...agentIds)', { agentIds });
    }

    qb.leftJoinAndMapOne('pnr.creatorUser', 'users', 'creatorUser', 'creatorUser.id = pnr.booked_by_id')
        .leftJoinAndMapOne('pnr.creatorAgent', 'agents', 'creatorAgent', 'creatorAgent.id = pnr.booked_by_id')
        .leftJoinAndMapOne('creatorAgent.agency', 'agencies', 'agency', 'agency.id = creatorAgent.agency_id');

    if (filters) {
        if (filters.pnrId) qb.andWhere('pnr.pnr_number ILIKE :pnrId', { pnrId: `%${filters.pnrId}%` });
        if (filters.status) qb.andWhere('pnr.status = :status', { status: filters.status });
        if (filters.createdAt) qb.andWhere('pnr.created_at = :createdAt', { createdAt: filters.createdAt });
        if (filters.departureDate) {
            const date = new Date(Number(filters.departureDate));
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            qb.andWhere('flights.departure_time >= :startOfDay AND flights.departure_time <= :endOfDay', {
                startOfDay: startOfDay.getTime(),
                endOfDay: endOfDay.getTime(),
            });
        }
        if (filters.paymentStatus !== undefined) qb.andWhere('pnr.isPaid = :isPaid', { isPaid: filters.paymentStatus });
        if (filters.issuer) {
            const nameParts = filters.issuer.trim().split(/\s+/); // split by spaces

            nameParts.forEach((part, index) => {
                qb.andWhere(
                    `(
                creatorUser.first_name ILIKE :p${index}
                OR creatorUser.middle_name ILIKE :p${index}
                OR creatorUser.last_name ILIKE :p${index}
                OR creatorAgent.first_name ILIKE :p${index}
                OR creatorAgent.middle_name ILIKE :p${index}
                OR creatorAgent.last_name ILIKE :p${index}
            )`,
                    { [`p${index}`]: `%${part}%` }
                );
            });
        }
    }

    const normalize = (pnr: any) => {
        const { creatorUser, creatorAgent, ...rest } = pnr;
        const creatorEntity = creatorUser || creatorAgent || null;
        return { ...rest, creator: creatorEntity };
    };

    if (filters?.pnrId) {
        const data = await qb.getOne();
        const normalized = data ? [normalize(data)] : [];
        return { data: normalized, count: data ? 1 : 0 };
    } else {
        const [data, count] = await qb.getManyAndCount();
        return { data: data.map(normalize), count };
    }
}
export function cleanPnr(results: any, user?: { role?: string }) {
    if (!results) return results;

    const result = { ...results };

    if (result.baggageDetails) {
        result.baggageDetails = processBaggageDetails(result.baggageDetails);
    }
    if (result.flights?.length) {
        result.flights = result.flights.map(
            ({ id, createdAt, updatedAt, pnrId, airline, departureAirport, arrivalAirport, ...rest }) => ({
                ...rest,
                airline,
                airlineName: getAirlineName(airline) || airline,
                departureAirport,
                departureAirportName: getAirportName(departureAirport) || departureAirport,
                arrivalAirport,
                arrivalAirportName: getAirportName(arrivalAirport) || arrivalAirport,
            })
        );
    }

    if (result.passengers?.length) {
        result.passengers = result.passengers.map(({ id, createdAt, updatedAt, pnrId, ...rest }) => rest);
    }
    if (result.contactDetails) {
        const { id, createdAt, updatedAt, pnrId, ...cleanContact } = result.contactDetails;
        result.contactDetails = cleanContact;
    }
    if (result.price) {
        result.price = processPriceByRole(result.price, user?.role);
    }
    if (result.taxes) {
        result.taxes = processTaxesByRole(result.taxes, user?.role);
    }
    if (result.creator) {
        result.creator = processCreatorByRole(result.creator, user?.role);
    }
    if (result.settlement_tickets) {
        result.settlement = result.settlement_tickets;
    }
    if (result.passengers?.length) {
        result.passengers = result.passengers.map(({ id, createdAt, updatedAt, pnrId, ...rest }) => {
            if (rest.tickets?.length) {
                rest.tickets = rest.tickets.map((ticket: any) => {
                    const { firstName, ...ticketRest } = ticket;
                    const titles = ['MR', 'MRS', 'MS', 'MISS', 'DR', 'PROF', 'MSTR'];
                    const parts = firstName?.trim().split(/\s+/) || [];
                    const foundTitle = parts.find((part: string) => titles.includes(part.toUpperCase()));
                    const nameParts = parts.filter((part: string) => !titles.includes(part.toUpperCase()));
                    return {
                        ...ticketRest,
                        firstName: foundTitle ? `${foundTitle} ${nameParts.join(' ')}`.trim() : firstName,
                    };
                });
            }
            return rest;
        });
    }

    if (result.tickets?.length) {
        const titles = ['MR', 'MRS', 'MS', 'MISS', 'DR', 'PROF', 'MSTR'];
        result.tickets = result.tickets.map((ticket: any) => {
            const { firstName, ...ticketRest } = ticket;
            const parts = (firstName?.trim() || '').split(/\s+/);
            const foundTitle = parts.find((part: string) => titles.includes(part.toUpperCase()));
            const nameParts = parts.filter((part: string) => !titles.includes(part.toUpperCase()));
            return {
                ...ticketRest,
                firstName: foundTitle ? `${foundTitle} ${nameParts.join(' ')}`.trim() : firstName,
            };
        });
    }
    return result;
}

export function processCreatorByRole(creator: any, userRole?: string) {
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUBADMIN' || userRole === 'SUPER_ADMIN';
    const isAgent = userRole === 'AGENT';
    const isAgency = userRole === 'AGENCY';

    if (!userRole || userRole === 'USER') {
        return filterUserCreators(creator);
    } else if (isAgent) {
        return filterAgentCreators(creator);
    } else if (isAdmin) {
        return filterAdminCreators(creator);
    } else if (isAgency) {
        return filterAgencyCreators(creator);
    } else {
        return undefined;
    }
}

export function filterUserCreators(creator: any) {
    return {
        id: creator.id,
        firstName: creator.firstName,
        middleName: creator.middleName,
        lastName: creator.lastName,
    };
}

export function filterAgentCreators(creator: any) {
    return {
        id: creator.id,
        firstName: creator.firstName,
        middleName: creator.middleName,
        lastName: creator.lastName,
        agencyName: creator?.agency?.name,
        agencyId: creator?.agencyId,
    };
}

export function filterAgencyCreators(creator: any) {
    return {
        id: creator.id,
        firstName: creator.firstName,
        middleName: creator.middleName,
        lastName: creator.lastName,
        agencyName: creator?.agency?.name,
        agencyId: creator.agencyId,
    };
}

export function filterAdminCreators(creator: any) {
    return {
        id: creator.id,
        firstName: creator.firstName,
        middleName: creator.middleName,
        lastName: creator.lastName,
        agencyName: creator?.agency?.name,
        agencyId: creator?.agencyId,
    };
}

export async function extractPnrInfo(xml: string): Promise<{
    sabrePnr: string | null;
    airlinePnr: string | null;
}> {
    try {
        const parsed = await parseStringPromise(xml, {
            explicitArray: false,
            ignoreAttrs: false,
            tagNameProcessors: [(name) => name.replace('tir310:', '')],
        });

        const itinerary = parsed['soap-env:Envelope']?.['soap-env:Body']?.['TravelItineraryReadRS']?.TravelItinerary;

        if (!itinerary) {
            console.warn('No itinerary found in PNR XML.');
            return { sabrePnr: null, airlinePnr: null };
        }

        const sabrePnr = itinerary?.ItineraryRef?.['$']?.ID || itinerary?.ItineraryRef?.UniqueID?.['$']?.ID || null;

        let airlinePnr: string | null = null;

        const reservationItems =
            itinerary?.ItineraryInfo?.ReservationItems?.Item || itinerary?.ItineraryInfo?.ReservationItems;

        const items = Array.isArray(reservationItems) ? reservationItems : [reservationItems];

        for (const item of items) {
            const supplierRef = item?.FlightSegment?.SupplierRef?.['$']?.ID;
            if (supplierRef && supplierRef.includes('*')) {
                const parts = supplierRef.split('*');
                const ref = parts[1];
                if (ref) {
                    airlinePnr = ref.trim();
                    break;
                }
            }
        }

        return { sabrePnr, airlinePnr };
    } catch (err) {
        console.error('Error parsing PNR XML:', err);
        return { sabrePnr: null, airlinePnr: null };
    }
}

export async function validatePnrPaymentAmount(
    pnrService: PnrService,
    pnrId: string,
    inputAmount: number,
    userId: string,
    userRole: UserRole
): Promise<number> {
    const pnrDetailResponse = await pnrService.PnrDetail({ PNR_Id: pnrId }, { id: userId, role: userRole });

    if (!pnrDetailResponse?.data?.length) {
        throw new Error('PNR not found');
    }

    const pnr = pnrDetailResponse.data[0];

    if (!pnr?.price?.bookingPrice) {
        throw new Error('PNR price not found');
    }

    const actualAmount = Number(pnr.price.bookingPrice);

    if (Number(inputAmount) !== actualAmount) {
        throw new Error(`Amount mismatch. Required: Rs. ${actualAmount}, Got: Rs. ${inputAmount}`);
    }

    return actualAmount;
}
