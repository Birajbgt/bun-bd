import { INestApplication } from "@nestjs/common";

export default async function globalTeardown() {
    const app: INestApplication = (global as any).__APP__;
    if (app) {
        await app.close();
    }
}
