import { forwardRef, Module } from '@nestjs/common';
import { WalletService } from '@/payment/wallet/wallet.service';
import { AgencyModule } from '@/agency/agency.module';
import { TransactionModule } from '@/transaction/transaction.module';
import { ConnectIpsModule } from '@/payment/connect-ips/connect-ips.module';
import { WalletResolver } from '@/payment/wallet/wallet.resolver';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [AgencyModule, TransactionModule, forwardRef(() => ConnectIpsModule),CommonModule],
    providers: [WalletService, WalletResolver],
    exports: [WalletService],
})
export class WalletModule {}
