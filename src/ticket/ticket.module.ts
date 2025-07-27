import { Module } from '@nestjs/common';
import { TicketResolver } from '@/ticket/ticket.resolver';
import { TicketService } from '@/ticket/ticket.service';
import { AdapterModule } from '@/adapters/adapter.module';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [AdapterModule, CommonModule],
    providers: [TicketResolver, TicketService],
})
export class TicketModule {}
