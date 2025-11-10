import { Injectable, Logger, InternalServerErrorException, OnModuleInit } from '@nestjs/common';
import { Client as MinioClient } from 'minio';
import { ConfigService } from '@nestjs/config';
import { v7 as uuidv7 } from 'uuid';
import * as path from 'path';

@Injectable()
export class UploadService implements OnModuleInit {
    private readonly logger = new Logger(UploadService.name);
    private readonly minioClient: MinioClient;
    private readonly bucketName: string;
    private readonly region = 'us-east-1';

    constructor(private readonly configService: ConfigService) {
        this.minioClient = new MinioClient({
            endPoint: this.configService.getOrThrow<string>('MINIO_ENDPOINT'),
            port: parseInt(this.configService.getOrThrow<string>('MINIO_PORT'), 10),
            useSSL: this.configService.get<string>('MINIO_USE_SSL') === 'true',
            accessKey: this.configService.getOrThrow<string>('MINIO_ACCESS_KEY'),
            secretKey: this.configService.getOrThrow<string>('MINIO_SECRET_KEY'),
        });
        this.bucketName = this.configService.get<string>('MINIO_BUCKET') || 'uploads';
    }

    async onModuleInit(): Promise<void> {
        try {
            const exists = await this.minioClient.bucketExists(this.bucketName);
            if (!exists) {
                await this.minioClient.makeBucket(this.bucketName, this.region);
                this.logger.log(`Bucket "${this.bucketName}" created`);
            }
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            this.logger.error(`Failed to initialize MinIO bucket: ${errorMessage}`);
            // Re-throw as a more specific error for initialization failures
            throw new InternalServerErrorException(`MinIO bucket initialization failed: ${errorMessage}`);
        }
    }

    private getPublicUrl(objectName: string): string {
        const protocol = this.configService.get<string>('MINIO_USE_SSL') === 'true' ? 'https' : 'http';
        const endpoint = this.configService.getOrThrow<string>('MINIO_ENDPOINT');
        const port = this.configService.getOrThrow<string>('MINIO_PORT');
        return `${protocol}://${endpoint}:${port}/${this.bucketName}/${objectName}`;
    }

    async uploadPublicFile(file: Express.Multer.File): Promise<{ url: string; objectName: string }> {
        if (!file) {
            throw new InternalServerErrorException('No file provided for upload');
        }
        try {
            const fileExt = path.extname(file.originalname);
            const objectName = `${new Date().toISOString().split('T')[0]}/${uuidv7()}${fileExt}`;
            await this.minioClient.putObject(this.bucketName, objectName, file.buffer, file.buffer.length, {
                'Content-Type': file.mimetype,
            });
            this.logger.log(`File uploaded publicly: ${objectName}`);
            const url = this.getPublicUrl(objectName);
            return { url, objectName };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            this.logger.error(`Public file upload failed: ${errorMessage}`);
            throw new InternalServerErrorException(`Public file upload failed: ${errorMessage}`);
        }
    }

    async getPresignedUploadUrl(fileName: string): Promise<{ url: string; objectName: string }> {
        try {
            const fileExt = path.extname(fileName);
            const objectName = `${new Date().toISOString().split('T')[0]}/${uuidv7()}${fileExt}`;
            // Expiry time in seconds, e.g., 15 minutes
            const expiryInSeconds = 15 * 60;
            const url = await this.minioClient.presignedPutObject(this.bucketName, objectName, expiryInSeconds);
            this.logger.log(`Generated presigned upload URL for: ${objectName}`);
            return { url, objectName };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            this.logger.error(`Failed to generate presigned upload URL: ${errorMessage}`);
            throw new InternalServerErrorException(`Failed to generate presigned upload URL: ${errorMessage}`);
        }
    }

    // Additional utility methods for better error handling and functionality
    async deleteFile(objectName: string): Promise<void> {
        try {
            await this.minioClient.removeObject(this.bucketName, objectName);
            this.logger.log(`File deleted: ${objectName}`);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            this.logger.error(`File deletion failed: ${errorMessage}`);
            throw new InternalServerErrorException(`File deletion failed: ${errorMessage}`);
        }
    }

    async getPresignedDownloadUrl(objectName: string, expires: number = 7 * 24 * 60 * 60): Promise<string> {
        try {
            return await this.minioClient.presignedGetObject(this.bucketName, objectName, expires);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            this.logger.error(`Failed to generate file URL: ${errorMessage}`);
            throw new InternalServerErrorException(`Failed to generate file URL: ${errorMessage}`);
        }
    }

    async fileExists(objectName: string): Promise<boolean> {
        try {
            await this.minioClient.statObject(this.bucketName, objectName);
            return true;
        } catch (error: unknown) {
            // File not found is expected behavior, not an error
            if (error instanceof Error && error.message.includes('Not Found')) {
                return false;
            }
            let errorMessage = 'Unknown error occurred';
            if (error instanceof Error) {
                errorMessage = error.message;
            } else if (typeof error === 'string') {
                errorMessage = error;
            }
            this.logger.error(`Failed to check file existence: ${errorMessage}`);
            throw new InternalServerErrorException(`Failed to check file existence: ${errorMessage}`);
        }
    }
}
