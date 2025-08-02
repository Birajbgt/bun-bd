import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { CreateAgencyRequest, GetAllAgenciesResponse, GetAgencyByIdResponse } from '@/agency/agency.schema';
import { LoginInput } from '@/auth/auth.schema';
import { UserRole } from '@/common/enum/user.enum';

describe('AgencyResolver (e2e)', () => {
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

    it('should create an agency', async () => {
        const createAgencyInput: CreateAgencyRequest = {
            email: 'testagency@example.com',
            password: 'password',
            phone: '+1123456789',
            contactPersonName: 'Agency Contact',
            contactPersonNumber: '+1987654321',
            licenseNumber: 'AGENCY123',
        };

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    mutation CreateAgency($input: CreateAgencyRequest!) {
                        createAgency(input: $input) {
                            success
                            message
                            id
                        }
                    }
                `,
                variables: { input: createAgencyInput },
            })
            .expect(200);

        expect(response.body.data.createAgency.success).toBe(true);
        expect(response.body.data.createAgency.message).toBe('Agency created successfully');
        expect(response.body.data.createAgency.id).toBeDefined();
    });

    it('should get all agencies', async () => {
        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    query GetAllAgencies($limit: Float!, $offset: Float!) {
                        getAllAgencies(limit: $limit, offset: $offset) {
                            success
                            message
                            agencies {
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

        const data: GetAllAgenciesResponse = response.body.data.getAllAgencies;
        expect(data.success).toBe(true);
        expect(data.message).toBe('Agencies fetched successfully');
        expect(data.agencies).toBeInstanceOf(Array);
        expect(data.total).toBeDefined();
    });

    it('should get an agency by ID', async () => {
        const createAgencyInput: CreateAgencyRequest = {
            email: 'anotheragency@example.com',
            password: 'password',
            phone: '+1123456780',
            contactPersonName: 'Another Agency Contact',
            contactPersonNumber: '+1987654320',
            licenseNumber: 'AGENCY456',
        };

        const createResponse = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    mutation CreateAgency($input: CreateAgencyRequest!) {
                        createAgency(input: $input) {
                            id
                        }
                    }
                `,
                variables: { input: createAgencyInput },
            });

        const agencyId = createResponse.body.data.createAgency.id;

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    query GetAgencyById($id: String!) {
                        getAgencyById(id: $id) {
                            success
                            message
                            agency {
                                id
                                name
                                email
                            }
                        }
                    }
                `,
                variables: { id: agencyId },
            })
            .expect(200);

        const data: GetAgencyByIdResponse = response.body.data.getAgencyById;
        expect(data.success).toBe(true);
        expect(data.message).toBe('Agency fetched successfully');
        expect(data.agency).toBeDefined();
        expect(data.agency.id).toBe(agencyId);
    });
});
