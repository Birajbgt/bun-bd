import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { XMLUtil } from '@/common/utils/xml.util';
import { DbModule } from '@/db/db.module';
import { GraphqlModule } from '@/graphql/graphql.module';
import { UserModule } from '@/user/user.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as joiInstance from 'joi';
import { BfmModule } from '@/bfm/bfm.module';
import { AuthModule } from '@/auth/auth.module';
import { AdminModule } from '@/admin/admin.module';
import { RevalidateModule } from '@/lfs/lfs.module';
import { PnrModule } from '@/pnr/pnr.module';
import { TicketModule } from '@/ticket/ticket.module';
import { AgencyModule } from '@/agency/agency.module';
import { AgentModule } from '@/agent/agent.module';
import { AdapterModule } from '@/adapters/adapter.module';
import { UploadModule } from '@/upload/upload.module';
import { CacheModule } from '@nestjs/cache-manager';
import { AirportsModule } from '@/airport/airport.module';
import { CommissionModule } from '@/commission/commission.module';
import { DiscountModule } from '@/discount/discount.module';
import { NotificationModule } from '@/notification/notification.module';
import { TransactionModule } from '@/transaction/transaction.module';
import { ConnectIpsModule } from '@/payment/connect-ips/connect-ips.module';
import { TtlModule } from '@/ttl/ttl.module';
import { TermsPrivacyModule } from '@/terms-privacy/terms-privacy.module';
import { GroupQueryModule } from '@/group-query/group-query.module';
import { TripQueryModule } from '@/trip-query/trip-query.module';
import { FaqModule } from '@/faqs/faq.module';
import { TripModule } from '@/trip/trip.module';
import { BlogsModule } from '@/blogs/blogs.module';
import { AnalyticsModule } from '@/analytics/analytics.module';
import { EmailCategoryModule } from '@/cms/email-category/email-category.module';
import { EmailTemplateModule } from '@/cms/email-template/email-template.module';
import { BulkEmailModule } from '@/cms/bulk-email/bulk-email.module';
import { SupportModule } from '@/support/support.module';
import { SettlementModule } from '@/settlement/settlement.module';
import { ManualPaymentModule } from '@/payment/manual/manual-payment.module';
import { PermissionsModule } from '@/permissions/permissions.module';
import { ContactModule } from '@/contact/contact.module';
import { HeliModule } from '@/heli/heli.module';
import { NoticeModule } from '@/notice/notice.module';
import { UnblockModule } from '@/unblock/unblock.module';
import { ScheduleModule } from '@nestjs/schedule';
import { BannerModule } from '@/banner/banner.module';
import { InvoiceModule } from '@/invoice/invoice.module';
import { BullModule } from '@nestjs/bullmq';
import { PdfModule } from '@/pdf/pdf.module';
import { WalletModule } from '@/payment/wallet/wallet.module';
import { PaymentModule } from '@/payment/payment.module';
import { StatementModule } from '@/statement/statement.module';
import { RefundModule } from '@/refund/refund.module';
import { ReversalModule } from '@/reversal/reversal.module';
import { CustomizeBookingModule } from '@/customize-booking/customize-booking.module';
import { SitemapModule } from './sitemap/sitemap.module';
import { SupplierModule } from '@/supplier/supplier.module';

@Module({
    imports: [
        UserModule,
        AuthModule,
        AdminModule,
        AgencyModule,
        AgentModule,
        GraphqlModule,
        DbModule,
        BfmModule,
        RevalidateModule,
        PnrModule,
        TicketModule,
        AdapterModule,
        UploadModule,
        UnblockModule,
        AirportsModule,
        CommissionModule,
        DiscountModule,
        NotificationModule,
        TransactionModule,
        WalletModule,
        PaymentModule,
        TtlModule,
        TermsPrivacyModule,
        GroupQueryModule,
        TripQueryModule,
        FaqModule,
        TripModule,
        BlogsModule,
        AnalyticsModule,
        AnalyticsModule,
        EmailCategoryModule,
        EmailTemplateModule,
        BulkEmailModule,
        SupportModule,
        SettlementModule,
        ManualPaymentModule,
        TransactionModule,
        ConnectIpsModule,
        PermissionsModule,
        ContactModule,
        HeliModule,
        NoticeModule,
        BannerModule,
        InvoiceModule,
        BullModule,
        PdfModule,
        StatementModule,
        RefundModule,
        ReversalModule,
        CustomizeBookingModule,
        SitemapModule,
        SupplierModule,
        ConfigModule.forRoot({
            validationSchema: joiInstance.object({
                // Database config
                DB_HOST: joiInstance.string().required(),
                DB_PORT: joiInstance.string().required(),
                DB_USERNAME: joiInstance.string().required(),
                DB_PASSWORD: joiInstance.string().required(),
                DB_DATABASE: joiInstance.string().required(),
                DB_SYNC: joiInstance.string().default('false'),
                DB_LOG: joiInstance.string().default('false'),

                // Application config
                NAMESPACE: joiInstance.string().required(),
                PORT: joiInstance.string().default('3000'),
                CORS_ORIGINS: joiInstance.string().default('http://localhost:3000'),

                // JWT config
                ACCESS_TOKEN_SECRET: joiInstance.string().required(),
                REFRESH_TOKEN_SECRET: joiInstance.string().required(),
                ACCESS_TOKEN_EXPIRES_IN: joiInstance.string().required(),
                REFRESH_TOKEN_EXPIRES_IN: joiInstance.string().required(),

                // Sabre API config
                SABRE_CREDENTIALS: joiInstance.string().required(),
                SABRE_SOAP_API_URL: joiInstance.string().required(),
                SABRE_PASSWORD: joiInstance.string().required(),
                SABRE_REST_API_URL: joiInstance.string().required(),
                SABRE_USERNAME: joiInstance.string().required(),
                SABRE_ORG: joiInstance.string().required(),

                // ConnectIPS config
                CIPS_MERCHANT_ID: joiInstance.string().required(),
                CIPS_USER_APP_ID: joiInstance.string().required(),
                CIPS_APP_NAME: joiInstance.string().required(),
                CIPS_MERCHANT_PASSWORD: joiInstance.string().required(),
                CIPS_LOGIN_URL: joiInstance.string().required(),
                CIPS_VALIDATION_URL: joiInstance.string().required(),
                CIPS_PFX_PATH: joiInstance.string().required(),
                CIPS_PFX_PASSWORD: joiInstance.string().required(),

                // RabbitMQ config
                RMQ_URL: joiInstance.string().default('amqp://localhost:5672'),
                RMQ_EMAIL_QUEUE: joiInstance.string().default('email_queue'),

                // Email config
                EMAIL_FROM: joiInstance.string().default('noreply@gotravel.com'),
                EMAIL_HOST: joiInstance.string().default('smtp.gmail.com'),
                EMAIL_PORT: joiInstance.string().default('587'),
                EMAIL_SECURE: joiInstance.boolean().default(false),
                EMAIL_USER: joiInstance.string().default('service@gotravel.com'),
                EMAIL_PASS: joiInstance.string().default('to-be-implemented'),
                EMAIL_TEMPLATES_PATH: joiInstance.string().default('templates'),

                // OAuth config
                GOOGLE_CLIENT_ID: joiInstance.string().required(),
                GOOGLE_CLIENT_SECRET: joiInstance.string().required(),
                GOOGLE_CALLBACK_URL: joiInstance.string().required(),
            }),
            validationOptions: { abortEarly: true },
            isGlobal: true,
        }),
        ScheduleModule.forRoot(),
        CacheModule.register(),
    ],
    controllers: [AppController],
    providers: [AppService, XMLUtil],
})
export class AppModule {}
