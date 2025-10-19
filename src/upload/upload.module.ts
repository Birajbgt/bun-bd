import { Module } from '@nestjs/common';
import { UploadService } from '@/upload/upload.service';
import { UploadController } from '@/upload/upload.controller';

@Module({
    imports: [],
    controllers: [UploadController],
    providers: [UploadService],
    exports: [UploadService],
})
export class UploadModule {}
