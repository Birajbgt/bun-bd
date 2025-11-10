import { Controller, Post, UploadedFile, UseInterceptors, Body, Get, Param } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from '@/upload/upload.service';
import { GetPresignedUploadUrlDto } from './dto/get-presigned-upload-url.dto';

@Controller('upload')
export class UploadController {
    constructor(private readonly service: UploadService) { }

    @Post('public')
    @UseInterceptors(FileInterceptor('file'))
    async uploadPublicFile(@UploadedFile() file: Express.Multer.File) {
        const { url, objectName } = await this.service.uploadPublicFile(file);
        return { message: 'File uploaded successfully', filename: file.originalname, fileURL: url, objectName };
    }

    @Post('presigned-upload-url')
    async getPresignedUploadUrl(@Body() getPresignedUploadUrlDto: GetPresignedUploadUrlDto) {
        const { fileName } = getPresignedUploadUrlDto;
        const { url, objectName } = await this.service.getPresignedUploadUrl(fileName);
        return { message: 'Presigned upload URL generated successfully', uploadUrl: url, objectName };
    }

    @Get('presigned-download-url/:objectName')
    async getPresignedDownloadUrl(@Param('objectName') objectName: string) {
        const url = await this.service.getPresignedDownloadUrl(objectName);
        return { message: 'Presigned download URL generated successfully', downloadUrl: url };
    }
}
