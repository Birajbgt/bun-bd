import { Module } from '@nestjs/common';
import { PnrModule } from '@/pnr/pnr.module';
import { CommonModule } from '@/common/common.module';
import { InvoiceService } from './invoice.service';
import { PdfModule } from '@/pdf/pdf.module';

@Module({
    imports: [PnrModule, CommonModule, PdfModule],
    providers: [InvoiceService],
    exports: [InvoiceService],
})
export class InvoiceModule {}
