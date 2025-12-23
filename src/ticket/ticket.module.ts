import { Module } from '@nestjs/common';
import { TicketResolver } from '@/ticket/ticket.resolver';
import { TicketService } from '@/ticket/ticket.service';
import { AdapterModule } from '@/adapters/adapter.module';
import { CommonModule } from '@/common/common.module';
import { TicketRepository } from '@/ticket/ticket.repository';
import { InvoiceModule } from '@/invoice/invoice.module';

@Module({
    imports: [AdapterModule, CommonModule, InvoiceModule],
    providers: [TicketResolver, TicketService, TicketRepository],
    exports: [TicketService],
})
export class TicketModule {}
