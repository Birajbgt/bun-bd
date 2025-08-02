import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import {
    LoginInput,
   RefreshTokenInput,
    TwoFactorAuthInput,
    VerifyTwoFactorAuthInput,
} from '@/auth/auth.schema';
import { UserRole } from '@/common/enum/user.enum';

describe('AuthResolver (e2e)', () => {
    let app: INestApplication;
    let accessToken: string;
    let refreshToken: string;

    beforeAll(async () => {
        app = (global as any).__APP__;
    });

    it('should allow a user to login and return tokens', async () => {
        const loginInput: LoginInput = {
            email: 'testuser@example.com',
            password: 'password',
            role: UserRole.USER,
        };

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .send({
                query: `
                    mutation Login($input: LoginInput!) {
                        login(input: $input) {
                            success
                            message
                            accessToken
                            refreshToken
                        }
                    }
                `,
                variables: { input: loginInput },
            })
            .expect(200);

        expect(response.body.data.login.success).toBe(true);
        expect(response.body.data.login.accessToken).toBeDefined();
        expect(response.body.data.login.refreshToken).toBeDefined();

        accessToken = response.body.data.login.accessToken;
        refreshToken = response.body.data.login.refreshToken;
    });

    it('should refresh tokens using a valid refresh token', async () => {
        const refreshTokenInput: RefreshTokenInput = {
            refreshToken: refreshToken,
        };

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .send({
                query: `
                    mutation RefreshToken($input: RefreshTokenInput!) {
                        refreshToken(input: $input) {
                            success
                            message
                            accessToken
                            refreshToken
                        }
                    }
                `,
                variables: { input: refreshTokenInput },
            })
            .expect(200);

        expect(response.body.data.refreshToken.success).toBe(true);
        expect(response.body.data.refreshToken.accessToken).toBeDefined();
        expect(response.body.data.refreshToken.refreshToken).toBeDefined();
    });

    it('should enable two-factor authentication for a user', async () => {
        const twoFactorAuthInput: TwoFactorAuthInput = {
            email: 'testuser@example.com', 
            role: UserRole.USER,
            enable: true,
        };

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .set('Authorization', `Bearer ${accessToken}`)
            .send({
                query: `
                    mutation EnableTwoFactorAuth($input: TwoFactorAuthInput!) {
                        enableTwoFactorAuth(input: $input) {
                            success
                            message
                        }
                    }
                `,
                variables: { input: twoFactorAuthInput },
            })
            .expect(200);

        expect(response.body.data.enableTwoFactorAuth.success).toBe(true);
    });

    it('should verify two-factor authentication code and return new tokens', async () => {
        const verifyTwoFactorAuthInput: VerifyTwoFactorAuthInput = {
            email: 'testuser@example.com', 
            role: UserRole.USER,
            code: '123456', // Needs to be replaced with a valid code we send for 2FA
        };

        const response = await request(app.getHttpServer())
            .post('/graphql')
            .send({
                query: `
                    mutation VerifyTwoFactorAuth($input: VerifyTwoFactorAuthInput!) {
                        verifyTwoFactorAuth(input: $input) {
                            success
                            message
                            accessToken
                            refreshToken
                        }
                    }
                `,
                variables: { input: verifyTwoFactorAuthInput },
            })
            .expect(200);

        expect(response.body.data.verifyTwoFactorAuth.success).toBe(true);
        expect(response.body.data.verifyTwoFactorAuth.accessToken).toBeDefined();
        expect(response.body.data.verifyTwoFactorAuth.refreshToken).toBeDefined();
    });
});
