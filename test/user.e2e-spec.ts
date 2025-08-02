import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { CreateUserInput, GetAllUsersResponse, GetUserByIdResponse } from '@/user/user.schema'
import { LoginInput } from '@/auth/auth.schema';
import { UserRole } from '@/common/enum/user.enum';

describe('UserResolver (e2e)', () => {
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

    it('should create a user', async () => {
        const createUserInput: CreateUserInput = {
            firstName: 'Test',
            lastName: 'User',
            email: 'testuser@example.com',
            password: 'password',
        };

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .send({
                query: `
                    mutation CreateUser($createUserInput: CreateUserInput!) {
                        createUser(createUserInput: $createUserInput) {
                            success
                            message
                            id
                        }
                    }
                `,
                variables: { createUserInput: createUserInput },
            })
            .expect(200);

        expect(response.body.data.createUser.success).toBe(true);
        expect(response.body.data.createUser.message).toBe('User created successfully');
        expect(response.body.data.createUser.id).toBeDefined();
    });

    it('should get all users', async () => {
        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    query GetAllUsers($limit: Float!, $offset: Float!) {
                        getAllUsers(limit: $limit, offset: $offset) {
                            success
                            message
                            users {
                                id
                                firstName
                                lastName
                                email
                            }
                            total
                        }
                    }
                `,
                variables: { limit: 10, offset: 0 },
            })
            .expect(200);

        const data: GetAllUsersResponse = response.body.data.getAllUsers;
        expect(data.success).toBe(true);
        expect(data.message).toBe('Users fetched successfully');
        expect(data.users).toBeInstanceOf(Array);
        expect(data.total).toBeDefined();
    });

    it('should get a user by ID', async () => {
        const createUserInput: CreateUserInput = {
            firstName: 'Another',
            lastName: 'User',
            email: 'anotheruser@example.com',
            password: 'password',
        };

        const createResponse = await request(app.getHttpServer())
            .post('/graphql')
            .send({
                query: `
                    mutation CreateUser($createUserInput: CreateUserInput!) {
                        createUser(createUserInput: $createUserInput) {
                            id
                        }
                    }
                `,
                variables: { createUserInput: createUserInput },
            });

        const userId = createResponse.body.data.createUser.id;

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${adminAccessToken}`)
            .send({
                query: `
                    query GetUserById($id: String!) {
                        getUserById(id: $id) {
                            success
                            message
                            user {
                                id
                                firstName
                                lastName
                                email
                            }
                        }
                    }
                `,
                variables: { id: userId },
            })
            .expect(200);

        const data: GetUserByIdResponse = response.body.data.getUserById;
        expect(data.success).toBe(true);
        expect(data.message).toBe('User fetched successfully');
        expect(data.user).toBeDefined();
        expect(data.user.id).toBe(userId);
    });
});
