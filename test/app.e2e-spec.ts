import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';

describe('AppController (e2e)', () => {
    let app: INestApplication;

    beforeAll(async () => {
        app = (global as any).__APP__;
    });

    it('/ (GET)', () => {
        return request(app.getHttpServer()).get('/').expect(200).expect('Gotravel Backend!');
    });
});
