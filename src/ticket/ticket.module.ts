import { Module } from '@nestjs/common';
import { SabreUtil } from '@/common/utils/sabre.util';
import { XMLUtil } from '@/common/utils/xml.util';
import { DateUtil } from '@/common/utils/date-format.util';
import { TicketResolver } from '@/ticket/ticket.resolver';
import { TicketService } from '@/ticket/ticket.service';

@Module({
    providers: [TicketResolver, TicketService, SabreUtil, XMLUtil, DateUtil],
})
export class TicketModule {}
