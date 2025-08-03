import { Test, TestingModule } from '@nestjs/testing';
import { UploadService } from '@/upload/upload.service';
import { Readable } from 'stream';

describe('UploadService', () => {
    let service: UploadService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [UploadService],
        }).compile();

        service = module.get<UploadService>(UploadService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should return a fileURL string', () => {
        const mockFile: Express.Multer.File = {
            fieldname: 'file',
            originalname: 'test.txt',
            encoding: '7bit',
            mimetype: 'text/plain',
            size: 1024,
            destination: '/tmp',
            filename: 'test.txt',
            path: '/tmp/test.txt',
            buffer: Buffer.from('test content'),
            stream: new Readable(), 
        };

        const result = service.uploadFile(mockFile);
        expect(result).toBe('fileURL'); 
    });
});
