import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { setConfigService } from '@/common/utils/getenv.util';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    await app.listen(process.env.PORT ?? 3000);
    const configService = app.get(ConfigService);
    setConfigService(configService);
}

bootstrap();
