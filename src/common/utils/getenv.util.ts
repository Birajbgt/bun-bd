import { ConfigService } from "@nestjs/config";

let configService: ConfigService;

/**
 * Set the ConfigService instance once at app bootstrap.
 */
export function setConfigService(service: ConfigService) {
  configService = service;
}

/**
 * Safe getter for environment variables with fallback support.
 * @param key Environment variable key
 * @param fallback Optional fallback value
 */
export function getEnv<T = string>(key: string, fallback?: T): T {
  if (!configService) {
    throw new Error(
      "ConfigService is not set. Call setConfigService() in main.ts",
    );
  }

  // handle optional fallback
  if (fallback !== undefined) {
    return configService.get<T>(key, fallback);
  }

  const value = configService.get<T>(key);
  if (value === undefined) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
}
