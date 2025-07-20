import { Injectable } from '@nestjs/common';

@Injectable()
export class DateUtil {
    static stripTimezone(datetime: string): string {
        const date = new Date(datetime);
        const iso = date.toISOString();
        return iso.split('.')[0];
    }
}
