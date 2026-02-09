import { Module } from '@nestjs/common';
import { WalletService } from '@/payment/wallet/wallet.service';
import { AgencyModule } from '@/agency/agency.module';
import { TransactionModule } from '@/transaction/transaction.module';
import { ConnectIpsModule } from '@/payment/connect-ips/connect-ips.module';

@Module({
    imports: [AgencyModule, TransactionModule, ConnectIpsModule],
    providers: [WalletService],
    exports: [WalletService],
})
export class WalletModule {}
