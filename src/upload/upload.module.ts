import { Module } from '@nestjs/common';
import { UploadService } from '@/upload/upload.service';
import { UploadController } from '@/upload/upload.controller';

@Module({
    imports: [],
    providers: [UploadController, UploadService],
    exports: [UploadController],
})
export class UploadModule {}
