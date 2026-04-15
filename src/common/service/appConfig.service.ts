import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppConfigService {
    constructor(private readonly configService: ConfigService) {}

    private get(key: string): string {
        const value = this.configService.get<string>(key);
        if (!value) {
            throw new Error(`Missing required config: ${key}`);
        }
        return value;
    }

    get targetCity(): string {
        return this.get('SABRE_ORG');
    }
}
