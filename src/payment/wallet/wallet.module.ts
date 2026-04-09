import { forwardRef, Module } from '@nestjs/common';
import { WalletService } from '@/payment/wallet/wallet.service';
import { AgencyModule } from '@/agency/agency.module';
import { TransactionModule } from '@/transaction/transaction.module';
import { ConnectIpsModule } from '@/payment/connect-ips/connect-ips.module';
import { WalletResolver } from '@/payment/wallet/wallet.resolver';
import { CommonModule } from '@/common/common.module';
import { TicketModule } from '@/ticket/ticket.module';
import { InvoiceModule } from '@/invoice/invoice.module';
import { PnrModule } from '@/pnr/pnr.module';
import { PubSub } from 'graphql-subscriptions';
import { WALLET_PUB_SUB } from './wallet.constants';
import { PaymentProcessingService } from '@/payment/payment-processing.service';
import { PaymentModule } from '@/payment/payment.module';

@Module({
    imports: [
        AgencyModule,
        TransactionModule,
        TicketModule,
        InvoiceModule,
        PnrModule,
        forwardRef(() => ConnectIpsModule),
        CommonModule,
        PaymentModule,
    ],
    providers: [
        WalletService,
        WalletResolver,
        {
            provide: WALLET_PUB_SUB,
            useValue: new PubSub(),
        },
    ],
    exports: [WalletService],
})
export class WalletModule {}
