import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InitiateWalletPaymentInput } from '@/payment/wallet/wallet.schema';
import { AgencyService } from '@/agency/agency.service';
import { ConnectIpsService } from '@/payment/connect-ips/connect-ips.service';
import { TransactionStatus, TransactionType } from '@/transaction/transaction.enums';
import { UserRole } from '@/common/enum/user.enum';
import { TransactionService } from '@/transaction/transaction.service';
import { WalletAction } from '@/common/enum/wallet.enum';

@Injectable()
export class WalletService {
    private readonly logger = new Logger(WalletService.name);
    constructor(
        private readonly agencyService: AgencyService,
        private readonly connectIpsService: ConnectIpsService,
        private readonly transactionService: TransactionService
    ) {}

    async initiatePayment(userId: string, input: InitiateWalletPaymentInput, userRole: UserRole) {
        try {
            const [agency] = await Promise.all([this.agencyService.getAgencyById(userId)]);
            if (!agency) {
                throw new InternalServerErrorException('agency not found.');
            }
            const balance = (agency.walletBalance || 0) + input.amount;
            this.logger.log('balance will be ', balance);
            const context = `wallet topup for${userId} of ${input.amount} `;

            const paymentResponse = await this.connectIpsService.initiatePayment(
                userId,
                {
                    amount: input.amount,
                    currency: input.currency,
                    transactionType: TransactionType.WALLET_RECHARGE,
                    contextId: context,
                },
                userRole
            );
            return paymentResponse;
        } catch (error) {
            this.logger.error('Error initiating ConnectIPS payment:', error);
            throw new InternalServerErrorException('Failed to initiate payment');
        }
    }

    async processTopupSuccess(transactionId: string) {
        const transaction = await this.transactionService.findById(transactionId);
        if (!transaction) {
            throw new InternalServerErrorException('transaction not found');
        }
        if (transaction.transactionType !== TransactionType.WALLET_RECHARGE) {
            throw new InternalServerErrorException('transaction type not found');
        }
        if (transaction.status !== TransactionStatus.SUCCESS) {
            throw new InternalServerErrorException('transaction status not found');
        }
        const agency = await this.agencyService.getAgencyById(transaction.userId);
        if (!agency) {
            throw new InternalServerErrorException('agency not found.');
        }
        return await this.agencyService.updateWalletBalance(agency.id, transaction.amount, WalletAction.ADD);
    }
}
