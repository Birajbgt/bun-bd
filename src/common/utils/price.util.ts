import { PnrPriceEntity } from '@/pnr-price/pnr-price.entity';

export function processPriceByRole(price: PnrPriceEntity, userRole?: string) {
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUBADMIN' || userRole === 'SUPER_ADMIN';
    const isAgent = userRole === 'AGENT';
    const isAgency = userRole === 'AGENCY';

    if (!userRole || userRole === 'USER') {
        return filterUserPrice(price);
    } else if (isAgent) {
        return filterAgentPrice(price);
    } else if (isAdmin) {
        return price;
    } else if (isAgency) {
        return filterAgencyPrice(price);
    } else {
        return undefined;
    }
}

function filterUserPrice(price: PnrPriceEntity) {
    return {
        pnrId: price.pnrId,
        bookingPrice: price.bookingPrice,
        currency: price.currency,
    };
}

function filterAgentPrice(price: PnrPriceEntity) {
    return {
        pnrId: price.pnrId,
        bookingPrice: price.bookingPrice,
        discount: price.discount,
        currency: price.currency,
    };
}

function filterAgencyPrice(price: PnrPriceEntity) {
    return {
        pnrId: price.pnrId,
        bookingPrice: price.bookingPrice,
        agencyMarkupPrice: price.agencyMarkupPrice,
        discount: price.discount,
        currency: price.currency,
    };
}
export function formatCurrency(amount: number, currency: string) {
    const formatted = new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);

    return `${currency} ${formatted}`;
}
