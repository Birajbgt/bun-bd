import { Module } from '@nestjs/common';
import { PnrModule } from '@/pnr/pnr.module';
import { CommonModule } from '@/common/common.module';
import { InvoiceResolver } from '@/invoice/invoice.resolver';
import { InvoiceService } from './invoice.service';
import { PdfModule } from '@/pdf/pdf.module';

@Module({
    imports: [PnrModule, CommonModule, PdfModule],
    providers: [InvoiceResolver, InvoiceService],
    exports: [InvoiceService],
})
export class InvoiceModule {}
