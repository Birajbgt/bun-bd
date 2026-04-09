import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { TicketModule } from '@/ticket/ticket.module';
import { InvoiceModule } from '@/invoice/invoice.module';
import { PaymentProcessingService } from '@/payment/payment-processing.service';

@Module({
    imports: [TicketModule, InvoiceModule, CommonModule],
    providers: [PaymentProcessingService],
    exports: [PaymentProcessingService],
})
export class PaymentModule {}
