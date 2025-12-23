import { Module } from '@nestjs/common';
import { PdfService } from '@/pdf/pdf.service';
import { UploadModule } from '@/upload/upload.module';

@Module({
    imports: [UploadModule],
    providers: [PdfService],
    exports: [PdfService],
})
export class PdfModule {}
