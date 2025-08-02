import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { CreateAgentRequest, GetAllAgentsResponse, GetAgentByIdResponse } from '@/agent/agent.schema';
import { LoginInput } from '@/auth/auth.schema';
import { UserRole } from '@/common/enum/user.enum';

describe('AgentResolver (e2e)', () => {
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

    it('should create an agent', async () => {
        const createAgentInput: CreateAgentRequest = {
            email: 'testagent@example.com',
            password: 'password',
            phone: '+1123456789',
            dateOfBirth: 946684800000, // Jan 1, 2000 
            nationality: 'US',
            address: '123 Agent St',
        };

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    mutation CreateAgent($input: CreateAgentRequest!) {
                        createAgent(input: $input) {
                            success
                            message
                            id
                        }
                    }
                `,
                variables: { input: createAgentInput },
            })
            .expect(200);

        expect(response.body.data.createAgent.success).toBe(true);
        expect(response.body.data.createAgent.message).toBe('Agent created successfully');
        expect(response.body.data.createAgent.id).toBeDefined();
    });

    it('should get all agents', async () => {
        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    query GetAllAgents($limit: Float!, $offset: Float!) {
                        getAllAgents(limit: $limit, offset: $offset) {
                            success
                            message
                            agents {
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

        const data: GetAllAgentsResponse = response.body.data.getAllAgents;
        expect(data.success).toBe(true);
        expect(data.message).toBe('Agents fetched successfully');
        expect(data.agents).toBeInstanceOf(Array);
        expect(data.total).toBeDefined();
    });

    it('should get an agent by ID', async () => {
        const createAgentInput: CreateAgentRequest = {
            email: 'anotheragent@example.com',
            password: 'password',
            phone: '+1987654321',
            dateOfBirth: 946684800000, // Jan 1, 2000 
            nationality: 'CA',
            address: '456 Other Rd',
        };

        const createResponse = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    mutation CreateAgent($input: CreateAgentRequest!) {
                        createAgent(input: $input) {
                            id
                        }
                    }
                `,
                variables: { input: createAgentInput },
            });

        const agentId = createResponse.body.data.createAgent.id;

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    query GetAgentById($id: String!) {
                        getAgentById(id: $id) {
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
                variables: { id: agentId },
            })
            .expect(200);

        const data: GetAgentByIdResponse = response.body.data.getAgentById;
        expect(data.success).toBe(true);
        expect(data.message).toBe('Agent fetched successfully');
        expect(data.agent).toBeDefined(); 
        expect(data.agent.id).toBe(agentId);
    });
});
