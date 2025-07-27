import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { GraphQLExceptionFilter } from '@/common/filters/graphql-exception-filter';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
    const logger = new Logger('Bootstrap');

    try {
        const app = await NestFactory.create(AppModule, {
            logger: ['error', 'warn', 'log', 'debug', 'verbose'],
        });
        const configService = app.get(ConfigService);
        const corsOrigins = configService.get<string>('CORS_ORIGINS')?.split(',') || ['http://localhost:3000'];
        app.enableCors({
            origin: corsOrigins,
        });
        logger.log(`CORS enabled for origins: ${corsOrigins.join(', ')}`);

        const rmqUrl = configService.get<string>('RMQ_URL', 'amqp://localhost:5672');
        const emailQueue = configService.get<string>('RMQ_EMAIL_QUEUE', 'email_queue');
        logger.log('Connecting to RabbitMQ microservices...');
        logger.log(`RabbitMQ URL: ${rmqUrl}`);

        app.connectMicroservice<MicroserviceOptions>({
            transport: Transport.RMQ,
            options: {
                urls: [rmqUrl],
                queue: emailQueue,
                queueOptions: {
                    durable: true,
                    arguments: {
                        'x-message-ttl': 300000,
                    },
                },
                noAck: false,
                prefetchCount: 10,
            },
        });

        app.connectMicroservice<MicroserviceOptions>({
            transport: Transport.REDIS,
            options: {
                host: configService.get<string>('REDIS_HOST', 'localhost'),
                port: configService.get<number>('REDIS_PORT', 6379),
            },
        });

        logger.log(`Email queue consumer configured: ${emailQueue}`);

        app.useGlobalPipes(
            new ValidationPipe({
                transform: true,
                whitelist: true,
                forbidNonWhitelisted: true,
            })
        );
        app.useGlobalFilters(new GraphQLExceptionFilter());
        logger.log('Starting microservices...');
        await app.startAllMicroservices();
        logger.log('All microservices started successfully');

        const port = Number(configService.get<string>('PORT', '3000'));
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
