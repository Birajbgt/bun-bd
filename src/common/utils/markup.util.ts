import { Injectable, Logger } from '@nestjs/common';
import { AdminRepository } from '@/admin/admin.repository';
import { AgencyRepository } from '@/agency/agency.repository';
import { PassengerTotalFareDto, totalFareDto } from '@/bfm/dtos/sabre-bfm.dto';

@Injectable()
export class MarkupUtil {
    private readonly logger = new Logger(MarkupUtil.name);
    constructor(
        private readonly adminRepo: AdminRepository,
        private readonly agencyRepo: AgencyRepository
    ) {}
    async getSuperAdmin() {
        return await this.adminRepo.getSuperAdmin();
    }

    async checkUser(input: any) {
        if (!input || input.role === 'USER') {
            this.logger.log('User', input);
            return await this.getUserMarkup();
        }
        if (input.role === 'AGENT') {
            this.logger.log('Agent');
            return await this.getAgentMarkup(input);
        }
    }

    async getUserMarkup() {
        const admin = await this.getSuperAdmin();
        if (!admin) {
            this.logger.error('Admin not found');
            return null;
        }
        return { adminMarkup: admin.userMarkupValue };
    }
    async getAgentMarkup(input) {
        const agency = await this.agencyRepo.getAgencyById(input.agencyId);
        if (!agency) {
            this.logger.error('Agency not found');
            return null;
        }
        const admin = await this.getSuperAdmin();
        if (!admin) {
            this.logger.error('Admin not found');
            return null;
        }
        return { adminMarkup: admin.agencyMarkupValue, agencyMarkup: agency.markupValue };
    }

    static addMarkupToFare(
        totalFare: totalFareDto | undefined,
        markups: { adminMarkup?: number; agencyMarkup?: number } | null,
        totalPassengers: number = 1
    ): totalFareDto | undefined {
        if (!totalFare) return totalFare;
        const adminMarkup = Number(markups?.adminMarkup || 0);
        const agencyMarkup = Number(markups?.agencyMarkup || 0);
        const totalMarkup = adminMarkup + agencyMarkup;
        const multiplier = Math.max(Number(totalPassengers || 1), 1);
        const add = totalMarkup * multiplier;
        return {
            ...totalFare,
            totalPrice: Number(totalFare.totalPrice || 0) + add,
            equivalentAmount: Number(totalFare.equivalentAmount || 0) + add,
            baseFareAmount: Number(totalFare.baseFareAmount || 0) + add,
        } as totalFareDto;
    }

    static calculatePerPassengerMarkup(
        passengerInfoList: any[] | undefined,
        markups: { adminMarkup?: number; agencyMarkup?: number } | null
    ): number {
        const adminMarkup = Number(markups?.adminMarkup || 0);
        const agencyMarkup = Number(markups?.agencyMarkup || 0);
        const totalMarkup = adminMarkup + agencyMarkup;
        const totalPassengers = (passengerInfoList || []).reduce((sum: number, p: any) => {
            const num = p?.passengerInfo?.passengerNumber ?? 1;
            return sum + Number(num || 0);
        }, 0);
        return totalPassengers > 0 ? totalMarkup / totalPassengers : 0;
    }

    static applyMarkupToPassengerFare(
        passengerFare: PassengerTotalFareDto | undefined,
        perPaxMarkup: number
    ): { baseFare: number; taxFare: number; totalFare: number } {
        const base = Number(passengerFare?.equivalentAmount || 0) + Number(perPaxMarkup || 0);
        const tax = Number(passengerFare?.totalTaxAmount || 0);
        const total =
            (passengerFare?.totalFare ?? Number(passengerFare?.equivalentAmount || 0) + tax) +
            Number(perPaxMarkup || 0);
        return { baseFare: base, taxFare: tax, totalFare: total };
    }
}
