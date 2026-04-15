import { forwardRef, Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { ConnectIpsResolver } from '@/payment/connect-ips/connect-ips.resolver';
import { ConnectIpsService } from '@/payment/connect-ips/connect-ips.service';
import { ConnectIpsUtil } from '@/payment/connect-ips/connect-ips.util';
import { TransactionModule } from '@/transaction/transaction.module';
import { PnrModule } from '@/pnr/pnr.module';
import { AdapterModule } from '@/adapters/adapter.module';
import { CommonModule } from '@/common/common.module';
import { TicketModule } from '@/ticket/ticket.module';
import { InvoiceModule } from '@/invoice/invoice.module';
import { WalletModule } from '@/payment/wallet/wallet.module';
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
        forwardRef(() => WalletModule),
        PaymentModule,
    ],
    providers: [ConnectIpsResolver, ConnectIpsService, ConnectIpsUtil],
    exports: [ConnectIpsService],
})
export class ConnectIpsModule {}
