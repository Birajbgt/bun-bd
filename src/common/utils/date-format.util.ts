import { Injectable } from '@nestjs/common';

@Injectable()
export class DateUtil {
    static stripTimezone(datetime: string): string {
        const date = new Date(datetime);
        const iso = date.toISOString();
        return iso.split('.')[0];
    }
    static calculateAge = (dob: string) => {
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        if (
            today.getMonth() < birthDate.getMonth() ||
            (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())
        ) {
            age--;
        }
        return age < 10 ? `0${age}` : `${age}`;
    };

    static calculateMonths = (dob: string) => {
        const birthDate = new Date(dob);
        const today = new Date();
        let totalMonths =
            (today.getFullYear() - birthDate.getFullYear()) * 12 + (today.getMonth() - birthDate.getMonth());
        if (today.getDate() < birthDate.getDate()) totalMonths--;
        return totalMonths < 10 ? `0${totalMonths}` : `${totalMonths}`;
    };

    static fixPartialDate(dateStr: string | undefined): string | null {
        if (!dateStr) return null;

        const isPartial = /^\d{2}-\d{2}T\d{2}:\d{2}$/.test(dateStr);
        if (isPartial) {
            const year = new Date().getFullYear();
            return `${year}-${dateStr}`;
        }

        return dateStr;
    }
}
