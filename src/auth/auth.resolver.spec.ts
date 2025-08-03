import { Test, TestingModule } from '@nestjs/testing';
import { AuthResolver } from '@/auth/auth.resolver';
import { AuthService } from '@/auth/auth.service';
import { LoginInput, RefreshTokenInput, TwoFactorAuthInput, VerifyTwoFactorAuthInput } from '@/auth/auth.schema';
import { UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { UserRole } from '@/common/enum/user.enum';

describe('AuthResolver', () => {
    let resolver: AuthResolver;
    let authService: AuthService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthResolver,
                {
                    provide: AuthService,
                    useValue: {
                        login: jest.fn(),
                        refreshToken: jest.fn(),
                        setTwoFactorAuthStatus: jest.fn(),
                        verifyTwoFactorAuth: jest.fn(),
                    },
                },
            ],
        }).compile();

        resolver = module.get<AuthResolver>(AuthResolver);
        authService = module.get<AuthService>(AuthService);
    });

    it('should be defined', () => {
        expect(resolver).toBeDefined();
    });

    describe('login', () => {
        it('should return tokens on successful login', async () => {
            const input: LoginInput = {
                email: 'test@example.com',
                password: 'password',
                role: UserRole.USER,
            };
            const mockTokens = { accessToken: 'access', refreshToken: 'refresh' };
            jest.spyOn(authService, 'login').mockResolvedValue(mockTokens);

            const result = await resolver.login(input);

            expect(result).toEqual({
                success: true,
                message: 'Login Success',
                accessToken: mockTokens.accessToken,
                refreshToken: mockTokens.refreshToken,
            });
            expect(authService.login).toHaveBeenCalledWith(input);
        });

        it('should throw UnauthorizedException on login failure', async () => {
            const input: LoginInput = {
                email: 'test@example.com',
                password: 'wrong',
                role: UserRole.USER,
            };
            jest.spyOn(authService, 'login').mockRejectedValue(new UnauthorizedException('Invalid credentials'));

            await expect(resolver.login(input)).rejects.toThrow(UnauthorizedException);
        });

        it('should throw InternalServerErrorException on unexpected error', async () => {
            const input: LoginInput = {
                email: 'test@example.com',
                password: 'password',
                role: UserRole.USER,
            };
            jest.spyOn(authService, 'login').mockRejectedValue(new Error('Something went wrong'));

            await expect(resolver.login(input)).rejects.toThrow(InternalServerErrorException);
        });
    });

    describe('refreshToken', () => {
        it('should return new tokens on successful refresh', async () => {
            const input: RefreshTokenInput = { refreshToken: 'oldRefresh' };
            const mockTokens = { accessToken: 'newAccess', refreshToken: 'newRefresh' };
            jest.spyOn(authService, 'refreshToken').mockResolvedValue(mockTokens);

            const result = await resolver.refreshToken(input);

            expect(result).toEqual({
                success: true,
                message: 'Token Refreshed Successfully',
                accessToken: mockTokens.accessToken,
                refreshToken: mockTokens.refreshToken,
            });
            expect(authService.refreshToken).toHaveBeenCalledWith(input.refreshToken);
        });

        it('should throw UnauthorizedException on refresh token failure', async () => {
            const input: RefreshTokenInput = { refreshToken: 'invalidRefresh' };
            jest.spyOn(authService, 'refreshToken').mockRejectedValue(
                new UnauthorizedException('Invalid refresh token')
            );

            await expect(resolver.refreshToken(input)).rejects.toThrow(UnauthorizedException);
        });

        it('should throw InternalServerErrorException on unexpected error', async () => {
            const input: RefreshTokenInput = { refreshToken: 'oldRefresh' };
            jest.spyOn(authService, 'refreshToken').mockRejectedValue(new Error('Something went wrong'));

            await expect(resolver.refreshToken(input)).rejects.toThrow(InternalServerErrorException);
        });
    });

    describe('enableTwoFactorAuth', () => {
        it('should enable 2FA successfully', async () => {
            const input: TwoFactorAuthInput = {
                email: 'test@example.com',
                role: UserRole.USER,
                enable: true,
            };
            jest.spyOn(authService, 'setTwoFactorAuthStatus').mockResolvedValue(undefined);

            const result = await resolver.enableTwoFactorAuth(input);

            expect(result).toEqual({
                success: true,
                message: 'Two-factor authentication enabled successfully.',
            });
            expect(authService.setTwoFactorAuthStatus).toHaveBeenCalledWith(input.email, input.role, input.enable);
        });

        it('should throw InternalServerErrorException on error', async () => {
            const input: TwoFactorAuthInput = {
                email: 'test@example.com',
                role: UserRole.USER,
                enable: true,
            };
            jest.spyOn(authService, 'setTwoFactorAuthStatus').mockRejectedValue(new Error('DB error'));

            await expect(resolver.enableTwoFactorAuth(input)).rejects.toThrow(InternalServerErrorException);
        });
    });

    describe('verifyTwoFactorAuth', () => {
        it('should verify 2FA successfully and return tokens', async () => {
            const input: VerifyTwoFactorAuthInput = {
                email: 'test@example.com',
                role: UserRole.USER,
                code: '123456',
            };
            const mockTokens = { accessToken: 'verifiedAccess', refreshToken: 'verifiedRefresh' };
            jest.spyOn(authService, 'verifyTwoFactorAuth').mockResolvedValue(mockTokens);

            const result = await resolver.verifyTwoFactorAuth(input);

            expect(result).toEqual({
                success: true,
                message: 'Two-factor authentication verified successfully.',
                accessToken: mockTokens.accessToken,
                refreshToken: mockTokens.refreshToken,
            });
            expect(authService.verifyTwoFactorAuth).toHaveBeenCalledWith(input.email, input.role, input.code);
        });

        it('should throw UnauthorizedException on 2FA verification failure', async () => {
            const input: VerifyTwoFactorAuthInput = {
                email: 'test@example.com',
                role: UserRole.USER,
                code: 'wrongCode',
            };
            jest.spyOn(authService, 'verifyTwoFactorAuth').mockRejectedValue(
                new UnauthorizedException('Invalid 2FA code')
            );

            await expect(resolver.verifyTwoFactorAuth(input)).rejects.toThrow(UnauthorizedException);
        });

        it('should throw InternalServerErrorException on unexpected error', async () => {
            const input: VerifyTwoFactorAuthInput = {
                email: 'test@example.com',
                role: UserRole.USER,
                code: '123456',
            };
            jest.spyOn(authService, 'verifyTwoFactorAuth').mockRejectedValue(new Error('Something went wrong'));

            await expect(resolver.verifyTwoFactorAuth(input)).rejects.toThrow(InternalServerErrorException);
        });
    });
});
