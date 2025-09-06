export function cleanTaxes(rawTaxes: any[]): any[] {
    return rawTaxes.map((t) => ({ ...(t?.taxDetails || {}) }));
}

export function filterAgentTaxes(taxes: any[]): any[] {
    return taxes.map((detail) => {
        if (!detail || typeof detail !== 'object') return detail;
        const copy: any = { ...detail };
        delete copy.individualAdminMarkup;
        delete copy.totalAdminMarkupForThisPaxType;
        delete copy.individualMarkup;
        delete copy.totalMarkupForThisPaxType;
        return copy;
    });
}

export function processTaxesByRole(taxes: any[], userRole?: string): any[] | undefined {
    if (!taxes?.length) return undefined;

    const cleaned = cleanTaxes(taxes);

    const isAdmin = userRole === 'ADMIN' || userRole === 'SUBADMIN' || userRole === 'SUPER_ADMIN';
    const isAgent = userRole === 'AGENT';

    if (!userRole || userRole === 'USER') {
        return undefined;
    } else if (isAgent) {
        return filterAgentTaxes(cleaned);
    } else if (isAdmin) {
        return cleaned;
    } else {
        return undefined;
    }
}
