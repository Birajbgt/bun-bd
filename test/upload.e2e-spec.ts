import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('UploadController (e2e)', () => {
    let app: INestApplication;

    beforeAll(async () => {
        app = (global as any).__APP__;
    });

    it('/upload (POST) - should upload a file', async () => {
        const dummyFilePath = join(__dirname, './test-file.txt');
        require('fs').writeFileSync(dummyFilePath, 'This is a dummy test file content.');
        const response = await request(app.getHttpServer()).post('/upload').attach('file', dummyFilePath).expect(201);
        expect(response.body.message).toBe('File uploaded successfully');
        expect(response.body.filename).toBe('test.txt');
        expect(response.body.fileURL).toBe('fileURL');
        require('fs').unlinkSync(dummyFilePath);
    });
});
