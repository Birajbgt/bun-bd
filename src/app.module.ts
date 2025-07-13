import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { XmlFileReader } from '@/common/utils/xml-string.util';
import { DbModule } from '@/db/db.module';
import { GraphqlModule } from '@/graphql/graphql.module';
import { UserModule } from '@/user/user.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as joiInstance from 'joi';
import { BfmModule } from '@/bfm/bfm.module';

@Module({
    imports: [
        UserModule,
        GraphqlModule,
        DbModule,
        BfmModule,
        ConfigModule.forRoot({
            validationSchema: joiInstance.object({
                DB_HOST: joiInstance.string().required(),
                DB_PORT: joiInstance.string().required(),
                DB_USERNAME: joiInstance.string().required(),
                DB_PASSWORD: joiInstance.string().required(),
                DB_DATABASE: joiInstance.string().required(),
                DB_SYNC: joiInstance.string().default('false'),
                DB_LOG: joiInstance.string().default('false'),
                NAMESPACE: joiInstance.string().required(),
                JWT_SECRET: joiInstance.string().required(),
                JWT_EXPIRES_IN: joiInstance.string().required(),
                SABRE_CREDENTIALS: joiInstance.string().required(),
                SABRE_SOAP_API_URL: joiInstance.string().required(),
                SABRE_PASSWORD: joiInstance.string().required(),
                SABRE_REST_API_URL: joiInstance.string().required(),
                SABRE_USERNAME: joiInstance.string().required(),
                SABRE_ORG: joiInstance.string().required(),
            }),
            validationOptions: { abortEarly: true },
            isGlobal: true,
        }),
    ],
    controllers: [AppController],
    providers: [AppService, XmlFileReader],
})
export class AppModule {}
