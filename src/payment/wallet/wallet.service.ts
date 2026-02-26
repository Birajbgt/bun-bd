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
import { PnrEntity } from '@/pnr/pnr.entity';
import { PNRBookingsUtil, validatePnrPaymentAmount } from '@/common/utils/pnr.util';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { TicketService } from '@/ticket/ticket.service';
import { InvoiceService } from '@/invoice/invoice.service';
import { PnrService } from '@/pnr/pnr.service';

@Injectable()
export class WalletService {
    private readonly logger = new Logger(WalletService.name);
    constructor(
        private readonly agencyService: AgencyService,
        @Inject(forwardRef(() => ConnectIpsService))
        private readonly connectIpsService: ConnectIpsService,
        private readonly dataSource: DataSource,
        private readonly transactionService: TransactionService,
        private readonly ticketService: TicketService,
        private readonly invoiceService: InvoiceService,
        private readonly pnrService: PnrService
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

    async processTopupByAdmin(agency: string, amount: number, action: WalletAction) {
        return await this.agencyService.updateWalletBalance(agency, amount, action);
    }

    async deductWalletPayment(userId: string, input: DeductWalletPaymentInput, userRole: UserRole) {
        const pnrRepo = this.dataSource.getRepository(PnrEntity);
        const existingPnr = await PNRBookingsUtil(input.pnrId, pnrRepo, PnrStatus.ACTIVE);

        if (!existingPnr) throw new Error('Invalid PNR');
        if (existingPnr.isPaid === true) throw new Error('PNR already paid');
        if (existingPnr.status !== PnrStatus.ACTIVE) throw new Error('PNR is not active');

        const actualAmount = await validatePnrPaymentAmount(
            this.pnrService,
            input.pnrId,
            input.amount,
            userId,
            userRole
        );

        const queryRunner = this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const agency = await this.agencyService.findAgencyByAgent(userId);

            if (!agency) {
                throw new Error('Agency not found');
            }

            const currentBalance = agency.walletBalance ?? 0;

            if (currentBalance < actualAmount) {
                throw new Error(
                    `Insufficient wallet balance. Required: Rs. ${input.amount}, Available: Rs. ${currentBalance}`
                );
            }

            agency.walletBalance = currentBalance - actualAmount;
            await queryRunner.manager.save(AgencyEntity, agency);

            existingPnr.isPaid = true;

            const transaction = queryRunner.manager.create(TransactionEntity, {
                userId,
                transactionType: TransactionType.FLIGHT_BOOKING,
                gateway: PaymentGateway.WALLET,
                amount: input.amount * 100,
                currency: input.currency,
                transactionStatus: TransactionStatus.SUCCESS,
                context: 'PNR',
                contextId: input.pnrId,
                userRole: userRole,
            });

            try {
                const ticketResponse = await this.ticketService.ticket({ PNR_Id: input.pnrId });
                await this.invoiceService.invoiceAndTicket({ PNR_Id: input.pnrId }, transaction.id);
                this.pnrService.updateBookingStatus({
                    PNR_Id: input.pnrId,
                    ticketStatus: ticketResponse.status,
                });
            } catch (ticketError) {
                this.logger.error(`Ticketing failed for PNR ${input.pnrId}:`, ticketError);
            }

            await queryRunner.manager.save(PnrEntity, existingPnr);
            await queryRunner.manager.save(TransactionEntity, transaction);

            await queryRunner.commitTransaction();

            return {
                success: true,
                message: 'Payment successful using wallet',
                walletBalance: agency.walletBalance,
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
