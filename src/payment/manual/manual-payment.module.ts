import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { TransactionModule } from '@/transaction/transaction.module';
import { PnrModule } from '@/pnr/pnr.module';
import { AdapterModule } from '@/adapters/adapter.module';
import { CommonModule } from '@/common/common.module';
import { TicketModule } from '@/ticket/ticket.module';
import { ManualPaymentResolver } from '@/payment/manual/manual-payment.resolver';
import { ManualPaymentService } from '@/payment/manual/manual-payment.service';
import { InvoiceModule } from '@/invoice/invoice.module';
import { PaymentModule } from '@/payment/payment.module';

@Module({
    imports: [
        HttpModule,
        ConfigModule,
        TransactionModule,
        PnrModule,
        AdapterModule,
        CommonModule,
        TicketModule,
        InvoiceModule,
        PaymentModule,
    ],
    providers: [ManualPaymentResolver, ManualPaymentService],
    exports: [ManualPaymentService],
})
export class ManualPaymentModule {}
