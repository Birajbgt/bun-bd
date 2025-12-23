import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import { TransactionService } from '@/transaction/transaction.service';
import { PaymentGateway, TransactionStatus } from '@/transaction/transaction.enums';
import { UserRole } from '@/common/enum/user.enum';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PNRBookingsUtil } from '@/common/utils/pnr.util';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { DataSource } from 'typeorm';
import { TicketService } from '@/ticket/ticket.service';
import { InitiateManualPaymentInput, ValidateManualPaymentInput } from '@/payment/manual/manual-payment.schema';
import { EmailUtil } from '@/common/utils/email.util';
import { ConfigService } from '@nestjs/config';
import { CommonResponse } from '@/common/schemas/common.schema';
import { InvoiceService } from '@/invoice/invoice.service';

@Injectable()
export class ManualPaymentService {
    private readonly logger = new Logger(ManualPaymentService.name);
    private readonly adminEmail: string;

    constructor(
        private readonly configService: ConfigService,
        private readonly transactionService: TransactionService,
        private readonly dataSource: DataSource,
        private readonly ticketService: TicketService,
        private readonly emailUtil: EmailUtil,
        private readonly invoiceService: InvoiceService
    ) {
        this.adminEmail = this.getRequiredConfig('EMAIL_USER');
    }

    private getRequiredConfig(key: string): string {
        const value = this.configService.get<string>(key);
        if (!value) {
            throw new Error(`Missing required config value for: ${key}`);
        }
        return value;
    }

    async initiatePayment(userId: string, input: InitiateManualPaymentInput, userRole: UserRole) {
        const gatewayTransactionId = uuidv7();
        try {
            const pnrRepo = this.dataSource.getRepository(PnrEntity);

            const existingPnr = await pnrRepo.findOne({
                where: { pnrNumber: input.contextId },
            });
            if (!existingPnr) {
                throw Error('Incorrect pnrNumber');
            }
            await this.transactionService.create({
                userId,
                amount: input.amount,
                currency: input.currency,
                transactionType: input.transactionType,
                contextId: input.contextId,
                gateway: PaymentGateway.MANUAL,
                status: TransactionStatus.PENDING,
                userRole: userRole,
                screenshotURL: input.screenshotURL,
            });
            // sent email to the admin
            await this.emailUtil.sendEmail(this.adminEmail, 'custom', { input }, 'Manual transaction Detail');

            await PNRBookingsUtil(input.contextId, pnrRepo, PnrStatus.PENDING);
            return {
                success: true,
                message: 'Initiate Payment Initiate Payment',
            };
        } catch (error) {
            this.logger.error('Error initiating ConnectIPS payment:', error);
            await this.transactionService.updateStatus(gatewayTransactionId, TransactionStatus.FAILED);
            throw new InternalServerErrorException('Failed to initiate payment');
        }
    }

    async validatePayment(input: ValidateManualPaymentInput): Promise<CommonResponse> {
        const { transactionId } = input;
        const transaction = await this.transactionService.findById(transactionId);

        if (!transaction) {
            this.logger.error(`Transaction not found for gateway ID: ${transactionId}`);
            throw new InternalServerErrorException('Transaction not found');
        }

        try {
            if (input.transactionStatus === TransactionStatus.SUCCESS) {
                await this.transactionService.updateStatus(transactionId, TransactionStatus.SUCCESS);

                const pnrRepo = this.dataSource.getRepository(PnrEntity);
                await PNRBookingsUtil(transaction.contextId, pnrRepo, PnrStatus.PENDING);

                try {
                    await this.ticketService.ticket({ PNR_Id: transaction.contextId });
                    await this.invoiceService.invoiceAndTicket({ PNR_Id: transaction.contextId },transaction.id);
                    return {
                        success: true,
                        message: 'Payment validated and ticket issued successfully.',
                    };
                } catch (ticketError) {
                    await this.transactionService.updateStatus(transactionId, TransactionStatus.SUCCESS);
                    this.logger.error(`Ticketing failed for PNR ${transaction.contextId}:`, ticketError);

                    return {
                        success: true,
                        message: 'Payment successful, but automated ticketing failed. Please contact support.',
                    };
                }
            } else {
                await this.transactionService.updateStatus(transactionId, TransactionStatus.FAILED);
                return {
                    success: false,
                    message: 'Payment validation failed.',
                };
            }
        } catch (error) {
            this.logger.error('Error validating ConnectIPS payment:', error.response?.data || error);
            await this.transactionService.updateStatus(transactionId, TransactionStatus.FAILED);
            throw new InternalServerErrorException('Failed to validate payment');
        }
    }
}
