import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import {
    CreateSubAdminRequest,
    CreateSubAdminResponse,
    GetAllSubAdminsResponse,
    GetSubAdminByIdResponse,
} from '@/admin/admin.schema';
import { UserGender } from '@/common/enum/user.enum';
import { LoginInput } from '@/auth/auth.schema';
import { UserRole } from '@/common/enum/user.enum';

describe('AdminResolver (e2e)', () => {
    let app: INestApplication;
    let adminAccessToken: string;

    beforeAll(async () => {
        app = (global as any).__APP__;

        const loginInput: LoginInput = {
            email: 'superadmin@example.com', 
            password: 'password', 
            role: UserRole.ADMIN,
        };

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .send({
                query: `
                    mutation Login($input: LoginInput!) {
                        login(input: $input) {
                            accessToken
                        }
                    }
                `,
                variables: { input: loginInput },
            });

        adminAccessToken = response.body.data.login.accessToken;
    });

    it('should create a sub-admin', async () => {
        const createSubAdminInput: CreateSubAdminRequest = {
            name: 'Test SubAdmin',
            email: 'testsubadmin@example.com',
            password: 'password',
            phone: '+1234567890',
            gender: UserGender.MALE,
            dateOfBirth: 946684800000, // Jan 1, 2000
            nationality: 'US',
            address: '123 Test St',
        };

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    mutation CreateSubAdmin($input: CreateSubAdminRequest!) {
                        createSubAdmin(input: $input) {
                            success
                            message
                            id
                        }
                    }
                `,
                variables: { input: createSubAdminInput },
            })
            .expect(200);

        const data: CreateSubAdminResponse = response.body.data.createSubAdmin;
        expect(data.success).toBe(true);
        expect(data.message).toBe('Sub Admin created successfully');
        expect(data.id).toBeDefined();
    });

    it('should get all sub-admins', async () => {
        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    query GetAllSubAdmins($limit: Float!, $offset: Float!) {
                        getAllSubAdmins(limit: $limit, offset: $offset) {
                            success
                            message
                            admins {
                                id
                                name
                                email
                            }
                            total
                        }
                    }
                `,
                variables: { limit: 10, offset: 0 },
            })
            .expect(200);

        const data: GetAllSubAdminsResponse = response.body.data.getAllSubAdmins;
        expect(data.success).toBe(true);
        expect(data.message).toBe('Sub Admins fetched successfully');
        expect(data.admins).toBeInstanceOf(Array);
        expect(data.total).toBeDefined();
    });

    it('should get a sub-admin by ID', async () => {
        const createSubAdminInput: CreateSubAdminRequest = {
            name: 'Another SubAdmin',
            email: 'anothersubadmin@example.com',
            password: 'password',
            phone: '+1987654321',
            gender: UserGender.FEMALE,
            dateOfBirth: 946684800000, // Jan 1, 2000 
            nationality: 'CA',
            address: '456 Other Rd',
        };

        const createResponse = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    mutation CreateSubAdmin($input: CreateSubAdminRequest!) {
                        createSubAdmin(input: $input) {
                            id
                        }
                    }
                `,
                variables: { input: createSubAdminInput },
            });

        const subAdminId = createResponse.body.data.createSubAdmin.id;

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    query GetSubAdminById($id: String!) {
                        getSubAdminById(id: $id) {
                            success
                            message
                            admin {
                                id
                                name
                                email
                            }
                        }
                    }
                `,
                variables: { id: subAdminId },
            })
            .expect(200);

        const data: GetSubAdminByIdResponse = response.body.data.getSubAdminById;
        expect(data.success).toBe(true);
        expect(data.message).toBe('Sub Admin fetched successfully');
        expect(data.admin).toBeDefined();
        expect(data.admin.id).toBe(subAdminId);
    });
});
