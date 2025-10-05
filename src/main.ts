import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';

async function bootstrap() {
    const logger = new Logger('Bootstrap');

    try {
        const app = await NestFactory.create(AppModule, {
            logger: ['error', 'warn', 'log', 'debug', 'verbose'],
        });

        const configService = app.get(ConfigService);
        const corsOrigins = configService.get<string>('CORS_ORIGINS')?.split(',') || ['http://localhost:3000'];

        app.enableCors({ origin: corsOrigins });
        logger.log(`CORS enabled for origins: ${corsOrigins.join(', ')}`);

        app.useGlobalPipes(
            new ValidationPipe({
                transform: true,
                whitelist: true,
                forbidNonWhitelisted: true,
            })
        );

        logger.log('All microservices started successfully');

        const port = Number(configService.get<string>('PORT', '3000'));
        logger.log(`Port ${port}`);
        await app.listen(port);

        logger.log(`Application successfully started on port ${port}`);
        logger.log(`GraphQL Playground available at: http://localhost:${port}/graphql`);
        logger.log('Application is ready to handle requests');
    } catch (error) {
        logger.error('Failed to bootstrap application', error);
        process.exit(1);
    }
}

void bootstrap();
