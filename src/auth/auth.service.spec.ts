import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '@/auth/auth.service';
import { UserService } from '@/user/user.service';
import { AdminService } from '@/admin/admin.service';
import { AgentService } from '@/agent/agent.service';
import { AgencyService } from '@/agency/agency.service';
import { TokenUtil } from '@/common/utils/token.util';
import { TokenService } from '@/tokens/token.service';
import { UserRole } from '@/common/enum/user.enum';
import * as bcrypt from 'bcryptjs';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
    let service: AuthService;
    let userService: UserService;
    let adminService: AdminService;
    let agentService: AgentService;
    let agencyService: AgencyService;
    let tokenUtil: TokenUtil;
    let tokenService: TokenService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: UserService,
                    useValue: {
                        getUserIdAndHashedPasswordByEmail: jest.fn(),
                        updateTwoFactorStatus: jest.fn(),
                    },
                },
                {
                    provide: AdminService,
                    useValue: {
                        getAdminIdAndHashedPasswordByEmail: jest.fn(),
                        updateTwoFactorStatus: jest.fn(),
                    },
                },
                {
                    provide: AgentService,
                    useValue: {
                        getAgentIdAndPasswordHashByEmail: jest.fn(),
                        updateTwoFactorStatus: jest.fn(),
                    },
                },
                {
                    provide: AgencyService,
                    useValue: {
                        getAgencyIdAndHashedPasswordByEmail: jest.fn(),
                        updateTwoFactorStatus: jest.fn(),
                    },
                },
                {
                    provide: TokenUtil,
                    useValue: {
                        generateAccessToken: jest.fn(),
                        generateRefreshToken: jest.fn(),
                        verifyToken: jest.fn(),
                    },
                },
                {
                    provide: TokenService,
                    useValue: {
                        generateAndSendTwoFactorCode: jest.fn(),
                        verifyTwoFactorCode: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        userService = module.get<UserService>(UserService);
        adminService = module.get<AdminService>(AdminService);
        agentService = module.get<AgentService>(AgentService);
        agencyService = module.get<AgencyService>(AgencyService);
        tokenUtil = module.get<TokenUtil>(TokenUtil);
        tokenService = module.get<TokenService>(TokenService);

        jest.spyOn(bcrypt, 'compareSync').mockReturnValue(true);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('login', () => {
        const mockUser = {
            id: 'userId123',
            hashedPassword: 'hashedPassword',
            twoFactorEnabled: false,
            email: 'user@example.com',
        };

        it('should return tokens on successful login for a user without 2FA', async () => {
            jest.spyOn(userService, 'getUserIdAndHashedPasswordByEmail').mockResolvedValue(mockUser);
            jest.spyOn(tokenUtil, 'generateAccessToken').mockReturnValue('accessToken');
            jest.spyOn(tokenUtil, 'generateRefreshToken').mockReturnValue('refreshToken');

            const result = await service.login({
                email: mockUser.email,
                password: 'password',
                role: UserRole.USER,
            });

            expect(result).toEqual({ accessToken: 'accessToken', refreshToken: 'refreshToken' });
            expect(userService.getUserIdAndHashedPasswordByEmail).toHaveBeenCalledWith(mockUser.email);
            expect(tokenUtil.generateAccessToken).toHaveBeenCalled();
            expect(tokenUtil.generateRefreshToken).toHaveBeenCalled();
        });

        it('should throw UnauthorizedException for invalid credentials', async () => {
            jest.spyOn(userService, 'getUserIdAndHashedPasswordByEmail').mockResolvedValue(null);

            await expect(
                service.login({
                    email: 'nonexistent@example.com',
                    password: 'password',
                    role: UserRole.USER,
                })
            ).rejects.toThrow(UnauthorizedException);
        });

        it('should throw UnauthorizedException and send 2FA code if 2FA is enabled', async () => {
            const userWith2FA = { ...mockUser, twoFactorEnabled: true };
            jest.spyOn(userService, 'getUserIdAndHashedPasswordByEmail').mockResolvedValue(userWith2FA);
            jest.spyOn(tokenService, 'generateAndSendTwoFactorCode').mockResolvedValue('123456');

            await expect(
                service.login({
                    email: userWith2FA.email,
                    password: 'password',
                    role: UserRole.USER,
                })
            ).rejects.toThrow(UnauthorizedException);
            expect(tokenService.generateAndSendTwoFactorCode).toHaveBeenCalledWith(userWith2FA.id, userWith2FA.email);
        });
    });

    describe('refreshToken', () => {
        it('should return new tokens on successful refresh', async () => {
            const decodedToken = { id: 'userId123', email: 'user@example.com', role: UserRole.USER };
            jest.spyOn(tokenUtil, 'verifyToken').mockReturnValue(decodedToken);
            jest.spyOn(tokenUtil, 'generateAccessToken').mockReturnValue('newAccessToken');
            jest.spyOn(tokenUtil, 'generateRefreshToken').mockReturnValue('newRefreshToken');

            const result = await service.refreshToken('oldRefreshToken');

            expect(result).toEqual({ accessToken: 'newAccessToken', refreshToken: 'newRefreshToken' });
            expect(tokenUtil.verifyToken).toHaveBeenCalledWith('oldRefreshToken', true);
            expect(tokenUtil.generateAccessToken).toHaveBeenCalledWith(decodedToken);
            expect(tokenUtil.generateRefreshToken).toHaveBeenCalledWith(decodedToken);
        });

        it('should throw UnauthorizedException for invalid refresh token', async () => {
            jest.spyOn(tokenUtil, 'verifyToken').mockImplementation(() => {
                throw new Error('Invalid token');
            });

            await expect(service.refreshToken('invalidRefreshToken')).rejects.toThrow(UnauthorizedException);
        });
    });

    describe('setTwoFactorAuthStatus', () => {
        const mockAdmin = {
            id: 'adminId123',
            hashedPassword: 'hashedPassword',
            twoFactorEnabled: false,
            email: 'admin@example.com',
        };

        it('should enable 2FA for an admin', async () => {
            jest.spyOn(adminService, 'getAdminIdAndHashedPasswordByEmail').mockResolvedValue(mockAdmin);
            jest.spyOn(adminService, 'updateTwoFactorStatus').mockResolvedValue(undefined);

            await service.setTwoFactorAuthStatus(mockAdmin.email, UserRole.ADMIN, true);

            expect(adminService.getAdminIdAndHashedPasswordByEmail).toHaveBeenCalledWith(mockAdmin.email);
            expect(adminService.updateTwoFactorStatus).toHaveBeenCalledWith(mockAdmin.id, true);
        });

        it('should disable 2FA for an admin', async () => {
            const adminWith2FA = { ...mockAdmin, twoFactorEnabled: true };
            jest.spyOn(adminService, 'getAdminIdAndHashedPasswordByEmail').mockResolvedValue(adminWith2FA);
            jest.spyOn(adminService, 'updateTwoFactorStatus').mockResolvedValue(undefined);

            await service.setTwoFactorAuthStatus(adminWith2FA.email, UserRole.ADMIN, false);

            expect(adminService.getAdminIdAndHashedPasswordByEmail).toHaveBeenCalledWith(adminWith2FA.email);
            expect(adminService.updateTwoFactorStatus).toHaveBeenCalledWith(adminWith2FA.id, false);
        });

        it('should throw UnauthorizedException if user not found', async () => {
            jest.spyOn(adminService, 'getAdminIdAndHashedPasswordByEmail').mockResolvedValue(null);

            await expect(
                service.setTwoFactorAuthStatus('nonexistent@example.com', UserRole.ADMIN, true)
            ).rejects.toThrow(UnauthorizedException);
        });
    });

    describe('verifyTwoFactorAuth', () => {
        const mockUserWith2FA = {
            id: 'userId123',
            hashedPassword: 'hashedPassword',
            twoFactorEnabled: true,
            email: 'user@example.com',
        };

        it('should return tokens on successful 2FA verification', async () => {
            jest.spyOn(userService, 'getUserIdAndHashedPasswordByEmail').mockResolvedValue(mockUserWith2FA);
            jest.spyOn(tokenService, 'verifyTwoFactorCode').mockResolvedValue(true);
            jest.spyOn(tokenUtil, 'generateAccessToken').mockReturnValue('accessToken');
            jest.spyOn(tokenUtil, 'generateRefreshToken').mockReturnValue('refreshToken');

            const result = await service.verifyTwoFactorAuth(mockUserWith2FA.email, UserRole.USER, '123456');

            expect(result).toEqual({ accessToken: 'accessToken', refreshToken: 'refreshToken' });
            expect(userService.getUserIdAndHashedPasswordByEmail).toHaveBeenCalledWith(mockUserWith2FA.email);
            expect(tokenService.verifyTwoFactorCode).toHaveBeenCalledWith(mockUserWith2FA.id, '123456');
            expect(tokenUtil.generateAccessToken).toHaveBeenCalled();
            expect(tokenUtil.generateRefreshToken).toHaveBeenCalled();
        });

        it('should throw UnauthorizedException if 2FA is not enabled', async () => {
            const userWithout2FA = { ...mockUserWith2FA, twoFactorEnabled: false };
            jest.spyOn(userService, 'getUserIdAndHashedPasswordByEmail').mockResolvedValue(userWithout2FA);

            await expect(service.verifyTwoFactorAuth(userWithout2FA.email, UserRole.USER, '123456')).rejects.toThrow(
                UnauthorizedException
            );
            expect(tokenService.verifyTwoFactorCode).not.toHaveBeenCalled();
        });

        it('should throw UnauthorizedException for invalid 2FA code', async () => {
            jest.spyOn(userService, 'getUserIdAndHashedPasswordByEmail').mockResolvedValue(mockUserWith2FA);
            jest.spyOn(tokenService, 'verifyTwoFactorCode').mockResolvedValue(false);

            await expect(
                service.verifyTwoFactorAuth(mockUserWith2FA.email, UserRole.USER, 'invalidCode')
            ).rejects.toThrow(UnauthorizedException);
            expect(tokenService.verifyTwoFactorCode).toHaveBeenCalledWith(mockUserWith2FA.id, 'invalidCode');
        });

        it('should throw UnauthorizedException if user not found', async () => {
            jest.spyOn(userService, 'getUserIdAndHashedPasswordByEmail').mockResolvedValue(null);

            await expect(
                service.verifyTwoFactorAuth('nonexistent@example.com', UserRole.USER, '123456')
            ).rejects.toThrow(UnauthorizedException);
            expect(tokenService.verifyTwoFactorCode).not.toHaveBeenCalled();
        });
    });
});
