import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from '@/upload/upload.service';

@Controller('upload')
export class UploadController {
    constructor(private readonly service: UploadService) {}

    @Post()
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(@UploadedFile() file: Express.Multer.File) {
        const url = await this.service.uploadFile(file);
        return { message: 'File uploaded successfully', filename: file.originalname, fileURL: url };
    }
}
