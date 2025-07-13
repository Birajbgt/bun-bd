import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (
                configService: ConfigService
            ): TypeOrmModuleOptions => {
                return {
                    type: 'postgres',
                    host: configService.get<string>('DB_HOST'),
                    port: parseInt(configService.get<string>('DB_PORT')!, 10),
                    username: configService.get<string>('DB_USERNAME'),
                    password: configService.get<string>('DB_PASSWORD'),
                    database: configService.get<string>('DB_DATABASE'),
                    synchronize:
                        configService.get<string>('DB_SYNC') === 'true',
                    logging: configService.get<string>('DB_LOG') === 'true',
                    entities: ['dist/**/*.entity{.ts,.js}'],
                    migrations: ['dist/migrations/*{.ts,.js}'],
                };
            },
            inject: [ConfigService],
        }),
    ],
})
export class DbModule {}
