import { ConfigService } from '@nestjs/config';

let configService: ConfigService;

export function setConfigService(service: ConfigService) {
    configService = service;
}

export function getEnv<T = string>(key: string, fallback?: T): T {
    if (!configService) {
        throw new Error(
            'ConfigService is not set. Call setConfigService() in main.ts',
        );
    }

    if (fallback !== undefined) {
        return configService.get<T>(key, fallback);
    }

    const value = configService.get<T>(key);
    if (value === undefined) {
        throw new Error(`Missing environment variable: ${key}`);
    }

    return value;
}
