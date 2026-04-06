import { HttpService } from '@nestjs/axios';
import { forwardRef, Inject, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { ConnectIpsUtil } from './connect-ips.util';
import {
    ConnectIpsTransactionPayload,
    InitiateConnectIpsPaymentInput,
    ValidateConnectIpsPaymentInput,
} from '@/payment/connect-ips/connect-ips.schema';
import { TransactionService } from '@/transaction/transaction.service';
import { PaymentGateway, TransactionStatus, TransactionType } from '@/transaction/transaction.enums';
import { UserRole } from '@/common/enum/user.enum';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PNRBookingsUtil } from '@/common/utils/pnr.util';
import { PnrStatus } from '@/common/enum/pnr.enum';
import { DataSource } from 'typeorm';
import { TicketService } from '@/ticket/ticket.service';
import { InvoiceService } from '@/invoice/invoice.service';
import { WalletService } from '@/payment/wallet/wallet.service';
import { randomBytes } from 'node:crypto';

@Injectable()
export class ConnectIpsService {
    private readonly logger = new Logger(ConnectIpsService.name);

    private readonly merchantId: string;
    private readonly appName: string;
    private readonly validationUrl: string;
    private readonly loginUrl: string;

    constructor(
        private readonly configService: ConfigService,
        private readonly httpService: HttpService,
        private readonly util: ConnectIpsUtil,
        private readonly transactionService: TransactionService,
        private readonly dataSource: DataSource,
        private readonly ticketService: TicketService,
        private readonly invoiceService: InvoiceService,
        @Inject(forwardRef(() => WalletService))
        private readonly walletService: WalletService
    ) {
        this.merchantId = this.getRequiredConfig('CIPS_MERCHANT_ID');
        this.appName = this.getRequiredConfig('CIPS_APP_NAME');
        this.validationUrl = this.getRequiredConfig('CIPS_VALIDATION_URL');
        this.loginUrl = this.getRequiredConfig('CIPS_LOGIN_URL');
    }
    private getAppId(userRole: UserRole): string {
        return userRole === UserRole.USER
            ? this.getRequiredConfig('CIPS_USER_APP_ID')
            : this.getRequiredConfig('CIPS_AGENCY_APP_ID');
    }

    private getRequiredConfig(key: string): string {
        const value = this.configService.get<string>(key);
        if (!value) {
            throw new Error(`Missing required config value for: ${key}`);
        }
        return value;
    }

    async initiatePayment(userId: string, input: InitiateConnectIpsPaymentInput, userRole: UserRole) {
        const appId = this.getAppId(userRole);
        const transaction = await this.transactionService.create({
            userId,
            amount: input.amount,
            currency: input.currency,
            transactionType: input.transactionType,
            contextId: input.contextId,
            gateway: PaymentGateway.CONNECT_IPS,
            status: TransactionStatus.INITIATED,
            userRole: userRole,
            txnID: generateTxnId(),
        });
        const transactionId = transaction.txnID;

        try {
            const transactionDate = new Date()
                .toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                })
                .split('/')
                .join('-');

            const successUrl =
                userRole === UserRole.AGENT
                    ? this.getRequiredConfig('CIPS_AGENT_SUCCESS_URL')
                    : this.getRequiredConfig('CIPS_USER_SUCCESS_URL');

            const failUrl =
                userRole === UserRole.AGENT
                    ? this.getRequiredConfig('CIPS_AGENT_FAILURE_URL')
                    : this.getRequiredConfig('CIPS_USER_FAILURE_URL');

            const payload = {
                MERCHANTID: this.merchantId,
                APPID: appId,
                APPNAME: this.appName,
                TXNID: transactionId,
                TXNDATE: transactionDate,
                TXNCRNCY: input.currency,
                TXNAMT: String(input.amount * 100),
                REFERENCEID: transactionId,
                REMARKS: `Payment for ${input.transactionType}`,
                PARTICULARS: `PNR: ${input.contextId}`,
                TOKEN: '',
            } satisfies ConnectIpsTransactionPayload;

            const message = this.util.buildMessage(payload, true);
            const token = this.util.generateSignature(message);

            const finalPayload = { ...payload, TOKEN: token };
            return {
                payload: finalPayload,
                paymentUrl: this.loginUrl,
                successUrl,
                failUrl,
            };
        } catch (error) {
            this.logger.error('Error initiating ConnectIPS payment:', error);
            await this.transactionService.updateStatus(transactionId, TransactionStatus.FAILED);
            throw new InternalServerErrorException('Failed to initiate payment');
        }
    }

    async validatePayment(input: ValidateConnectIpsPaymentInput, userRole) {
        const appId = this.getAppId(userRole);
        const { transactionId } = input;
        const transaction = await this.transactionService.findByTxnId(transactionId);

        if (!transaction) {
            this.logger.error(`Transaction not found for gateway ID: ${transactionId}`);
            throw new InternalServerErrorException('Transaction not found');
        }

        const cipsPassword = this.configService.get<string>('CIPS_MERCHANT_PASSWORD');
        if (!cipsPassword) {
            this.logger.error(`CIPS_MERCHANT_PASSWORD not found: ${cipsPassword}`);
            throw new InternalServerErrorException('An exception occurred during payment');
        }

        try {
            const validationPayload = {
                MERCHANTID: this.merchantId,
                APPID: appId,
                REFERENCEID: transactionId,
                TXNAMT: String(transaction.amount * 100),
            };

            const message = this.util.buildMessage(validationPayload);
            const token = this.util.generateSignature(message);

            const requestPayload = {
                merchantId: parseInt(this.merchantId, 10),
                appId: appId,
                referenceId: transactionId,
                txnAmt: transaction.amount * 100,
                token,
            };

            const response = await firstValueFrom(
                this.httpService.post(this.validationUrl, requestPayload, {
                    auth: {
                        username: appId,
                        password: cipsPassword,
                    },
                })
            );

            const responseData = response.data;

            if (responseData.status === 'SUCCESS') {
                await this.transactionService.updateStatus(transaction.id, TransactionStatus.SUCCESS);

                if (transaction.transactionType === TransactionType.WALLET_RECHARGE) {
                    await this.walletService.processTopupSuccess(transaction.id);
                    return {
                        success: true,
                        message: 'Wallet balance load successfully',
                    };
                }

                const pnrRepo = this.dataSource.getRepository(PnrEntity);
                await PNRBookingsUtil(transaction.contextId, pnrRepo, PnrStatus.PENDING);

                try {
                    await this.ticketService.ticket({ PNR_Id: transaction.contextId });
                    await this.invoiceService.invoiceAndTicket({ PNR_Id: transaction.contextId }, transaction.id);
                    return {
                        success: true,
                        message: 'Payment validated and ticket issued successfully.',
                        status: responseData.status,
                        detail: responseData.statusDesc,
                    };
                } catch (ticketError) {
                    this.logger.error(`Ticketing failed for PNR ${transaction.contextId}:`, ticketError);

                    return {
                        success: true,
                        message: 'Payment successful, but automated ticketing failed. Please contact support.',
                        status: responseData.status,
                        detail: responseData.statusDesc,
                    };
                }
            } else {
                await this.transactionService.updateStatus(transactionId, TransactionStatus.FAILED);
                return {
                    success: false,
                    message: 'Payment validation failed.',
                    status: responseData.status,
                    detail: responseData.statusDesc,
                };
            }
        } catch (error) {
            this.logger.error('Error validating ConnectIPS payment:', error.response?.data || error);
            await this.transactionService.updateStatus(transactionId, TransactionStatus.FAILED);
            throw new InternalServerErrorException('Failed to validate payment');
        }
    }
}

export function generateTxnId(): string {
    return 'TXN' + randomBytes(8).toString('hex').toUpperCase();
}
