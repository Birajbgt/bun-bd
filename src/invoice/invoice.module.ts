import { Module } from '@nestjs/common';
import { PnrModule } from '@/pnr/pnr.module';
import { CommonModule } from '@/common/common.module';
import { InvoiceResolver } from '@/invoice/invoice.resolver';
import { InvoiceService } from './invoice.service';

@Module({
    imports: [PnrModule, CommonModule],
    providers: [InvoiceResolver, InvoiceService],
    exports: [],
})
export class InvoiceModule { }
