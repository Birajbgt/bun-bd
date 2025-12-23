export function cleanTaxes(rawTaxes: any[]): any[] {
    return rawTaxes.map((t) => {
        const taxDetails = t?.taxDetails || {};

        if (taxDetails?.Taxes) {
            taxDetails.Taxes.Tax = taxDetails.Taxes.Tax || { Amount: '0', TaxCode: '' };
            taxDetails.Taxes.TaxBreakdownCode = taxDetails.Taxes?.TaxBreakdownCode || [];
        } else {
            taxDetails.Taxes = {
                Tax: { Amount: '0', TaxCode: '' },
                TaxBreakdownCode: [],
            };
        }

        taxDetails.PassengerType = taxDetails.PassengerType || 'ADT';

        taxDetails.passengerQuantity = taxDetails.passengerQuantity
            ? String(taxDetails.passengerQuantity).padStart(2, '0')
            : '01';
        return {
            ...taxDetails,
            PassengerType: taxDetails.PassengerType,
            PassengerQuantity: taxDetails.passengerQuantity,
            Tax: taxDetails.Taxes?.Tax || { Amount: '0', TaxCode: '' },
            TaxBreakdownCode: taxDetails.Taxes?.TaxBreakdownCode || [],
        };
    });
}

export function filterAgentTaxes(taxes: any[]): any[] {
    return taxes.map((detail) => {
        if (!detail || typeof detail !== 'object') return detail;
        const copy: any = { ...detail };
        delete copy.individualAdminMarkup;
        delete copy.totalAdminMarkupForThisPaxType;
        delete copy.individualMarkup;
        delete copy.totalMarkupForThisPaxType;
        delete copy.individualAgencyMarkup;
        delete copy.totalAgencyMarkupForThisPaxType;
        delete copy.TotalFare;
        delete copy.calculations;
        return copy;
    });
}

export function filterAgencyTaxes(taxes: any[]): any[] {
    return taxes.map((detail) => {
        if (!detail || typeof detail !== 'object') return detail;
        const copy: any = { ...detail };
        delete copy.individualAdminMarkup;
        delete copy.totalAdminMarkupForThisPaxType;
        delete copy.individualMarkup;
        delete copy.totalMarkupForThisPaxType;
        delete copy.TotalFare;
        delete copy.calculations;
        return copy;
    });
}

export function processTaxesByRole(taxes: any[], userRole?: string): any[] | undefined {
    if (!taxes?.length) return undefined;
    if (!userRole) {
        return taxes;
    }

    const cleaned = cleanTaxes(taxes);

    const isAdmin = userRole === 'ADMIN' || userRole === 'SUBADMIN' || userRole === 'SUPER_ADMIN';
    const isAgent = userRole === 'AGENT';
    const isAgency = userRole === 'AGENCY';

    if (!userRole || userRole === 'USER') {
        return undefined;
    } else if (isAgent) {
        return filterAgentTaxes(cleaned);
    } else if (isAdmin) {
        return cleaned;
    } else if (isAgency) {
        return filterAgencyTaxes(cleaned);
    } else {
        return undefined;
    }
}
