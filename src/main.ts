import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { ValidationPipe } from '@nestjs/common';
import { GraphQLExceptionFilter } from '@/common/filters/graphql-exception-filter';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        cors: {
            origin: ['*'],
        },
    });
    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
        })
    );
    app.useGlobalFilters(new GraphQLExceptionFilter());
    await app.listen(process.env.PORT ?? 3000);
}

void bootstrap().then();
