import { forwardRef, HttpException, Inject, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import {
    BalanceCheckResponse,
    DeductWalletPaymentInput,
    InitiateWalletPaymentInput,
} from '@/payment/wallet/wallet.schema';
import { AgencyService } from '@/agency/agency.service';
import { ConnectIpsService } from '@/payment/connect-ips/connect-ips.service';
import { PaymentGateway, TransactionStatus, TransactionType } from '@/transaction/transaction.enums';
import { UserRole } from '@/common/enum/user.enum';
import { TransactionService } from '@/transaction/transaction.service';
import { WalletAction } from '@/common/enum/wallet.enum';
import { AgencyEntity } from '@/agency/agency.entity';
import { TransactionEntity } from '@/transaction/transaction.entity';
import { DataSource } from 'typeorm';
import { PnrUtil } from '@/common/utils/pnr.util';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PaymentProcessingService } from '@/payment/payment-processing.service';
import { randomBytes } from 'crypto';

@Injectable()
export class WalletService {
    private readonly logger = new Logger(WalletService.name);
    constructor(
        private readonly agencyService: AgencyService,
        @Inject(forwardRef(() => ConnectIpsService))
        private readonly connectIpsService: ConnectIpsService,
        private readonly dataSource: DataSource,
        private readonly transactionService: TransactionService,
        private readonly paymentProcessingService: PaymentProcessingService // ✅ add this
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
        const cleanedUserId = transaction.userId.replace(/-/g, '');
        const agency = await this.agencyService.getAgencyById(cleanedUserId);
        if (!agency) {
            throw new InternalServerErrorException('agency not found.');
        }
        return await this.agencyService.updateWalletBalance(agency.id, transaction.amount, WalletAction.ADD);
    }

    async processTopupByAdmin(agencyId: string, amount: number, action: WalletAction, currency: string = 'NPR') {
        const result = await this.agencyService.updateWalletBalance(agencyId, amount, action);

        await this.transactionService.create({
            userId: agencyId,
            userRole: UserRole.ADMIN,
            amount,
            transactionType:
                action === WalletAction.ADD ? TransactionType.WALLET_RECHARGE : TransactionType.WALLET_DISCHARGE,
            gateway: PaymentGateway.MANUAL,
            status: TransactionStatus.SUCCESS,
            currency,
            contextId: 'WALLET_TOPUP',
            txnID: generateTxnId(),
        });

        return result;
    }

    async deductWalletPayment(userId: string, input: DeductWalletPaymentInput, userRole: UserRole) {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);
        const pnr = await PnrUtil(input.pnrId, pnrRepo);
        if (!pnr) {
            throw new Error(`PNR not found for id: ${input.pnrId}`);
        }

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        let transaction: TransactionEntity;
        let newWalletBalance: number;

        try {
            const agency = await this.agencyService.findAgencyByAgent(userId);
            if (!agency) {
                throw new Error('Agency not found');
            }

            const currentBalance = agency.walletBalance ?? 0;
            if (currentBalance < input.amount) {
                throw new Error(
                    `Insufficient wallet balance. Required: Rs. ${input.amount}, Available: Rs. ${currentBalance}`
                );
            }

            newWalletBalance = currentBalance - input.amount;
            agency.walletBalance = newWalletBalance;
            await queryRunner.manager.save(AgencyEntity, agency);

            transaction = queryRunner.manager.create(TransactionEntity, {
                userId,
                transactionType: TransactionType.FLIGHT_BOOKING,
                gateway: PaymentGateway.WALLET,
                amount: input.amount * 100,
                currency: input.currency,
                transactionStatus: TransactionStatus.SUCCESS,
                context: 'PNR',
                contextId: input.pnrId,
                userRole: userRole,
                txnID: generateTxnId(),
            });
            await queryRunner.manager.save(TransactionEntity, transaction);
            await queryRunner.commitTransaction();
            const ticketingResult = await this.paymentProcessingService.processSuccessfulPayment(
                transaction.id,
                input.pnrId
            );

            return {
                ...ticketingResult,
                walletBalance: newWalletBalance,
                transactionId: transaction.id,
            };
        } catch (error) {
            await queryRunner.rollbackTransaction();
            this.logger.error('Error deducting wallet payment', error?.stack || error);
            throw error instanceof HttpException ? error : new InternalServerErrorException('Wallet deduction failed');
        } finally {
            await queryRunner.release();
        }
    }

    async getBalance(userId: string, userRole: UserRole): Promise<BalanceCheckResponse> {
        if (userRole === UserRole.AGENT) {
            const agency = await this.agencyService.findAgencyByAgent(userId);

            if (!agency) {
                return {
                    success: false,
                    message: 'Agency not found for this agent',
                    errorCode: 'AGENCY_NOT_FOUND',
                };
            }

            return {
                success: true,
                message: 'Balance fetched successfully',
                agencyId: agency.id,
                walletBalance: agency.walletBalance,
            };
        }

        if (userRole === UserRole.AGENCY) {
            const agency = await this.agencyService.getAgencyById(userId);

            if (!agency) {
                return {
                    success: false,
                    message: 'Agency not found',
                    errorCode: 'AGENCY_NOT_FOUND',
                };
            }

            return {
                success: true,
                message: 'Balance fetched successfully',
                agencyId: agency.id,
                walletBalance: agency.walletBalance,
            };
        }

        return {
            success: false,
            message: 'Invalid user role',
            errorCode: 'INVALID_ROLE',
        };
    }
}

function generateTxnId(): string {
    return randomBytes(10).toString('hex').toUpperCase(); // 20 chars
}
