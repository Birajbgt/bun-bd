import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class UploadService {
    private readonly logger = new Logger(UploadService.name);

    uploadFile(file: Express.Multer.File): string {
        this.logger.warn('Todo, File uploaded:', file);
        return 'fileURL';
    }
}
