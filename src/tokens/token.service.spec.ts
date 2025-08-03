import { Test, TestingModule } from '@nestjs/testing';
import { TokenService } from '@/tokens/token.service';
import { TokenRepository } from '@/tokens/token.repository';
import { EmailUtil } from '@/common/utils/email.util';
import { TokenCodeType } from '@/common/enum/token.enum';
import { TokenEntity } from '@/tokens/token.entity';

describe('TokenService', () => {
    let service: TokenService;
    let tokenRepository: TokenRepository;
    let emailUtil: EmailUtil;

    const createMockTokenEntity = (overrides?: Partial<TokenEntity>): TokenEntity => ({
        id: 'mockId',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        userId: 'someUserId',
        code: '123456',
        type: TokenCodeType.TWO_FACTOR_AUTHENTICATION,
        expiresAt: Date.now() + 3600000,
        generateIdAndTimestamps: jest.fn(),
        updateTimestamp: jest.fn(),
        ...overrides,
    });

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TokenService,
                {
                    provide: TokenRepository,
                    useValue: {
                        createToken: jest.fn(),
                        findToken: jest.fn(),
                        deleteToken: jest.fn(),
                    },
                },
                {
                    provide: EmailUtil,
                    useValue: {
                        sendEmail: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<TokenService>(TokenService);
        tokenRepository = module.get<TokenRepository>(TokenRepository);
        emailUtil = module.get<EmailUtil>(EmailUtil);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('generateAndSendTwoFactorCode', () => {
        it('should generate, save, and send a 2FA code', async () => {
            const userId = 'someUserId';
            const email = 'test@example.com';

            jest.spyOn(tokenRepository, 'createToken').mockResolvedValue(createMockTokenEntity());
            jest.spyOn(emailUtil, 'sendEmail').mockResolvedValue({ success: true, messageId: '123' });

            const code = await service.generateAndSendTwoFactorCode(userId, email);

            expect(code).toHaveLength(6);
            expect(tokenRepository.createToken).toHaveBeenCalledWith(
                userId,
                expect.any(String),
                TokenCodeType.TWO_FACTOR_AUTHENTICATION,
                expect.any(Number)
            );
            expect(emailUtil.sendEmail).toHaveBeenCalledWith(email, 'two-factor-auth', { code });
        });
    });

    describe('verifyTwoFactorCode', () => {
        it('should return true for a valid, non-expired code', async () => {
            const userId = 'someUserId';
            const code = '123456';
            const mockToken = createMockTokenEntity({ userId, code, expiresAt: Date.now() + 10000 });

            jest.spyOn(tokenRepository, 'findToken').mockResolvedValue(mockToken);
            jest.spyOn(tokenRepository, 'deleteToken').mockResolvedValue(undefined);

            const result = await service.verifyTwoFactorCode(userId, code);

            expect(result).toBe(true);
            expect(tokenRepository.findToken).toHaveBeenCalledWith(
                userId,
                code,
                TokenCodeType.TWO_FACTOR_AUTHENTICATION
            );
            expect(tokenRepository.deleteToken).toHaveBeenCalledWith(mockToken.id);
        });

        it('should return false for an invalid code', async () => {
            const userId = 'someUserId';
            const code = 'invalidCode';

            jest.spyOn(tokenRepository, 'findToken').mockResolvedValue(null);

            const result = await service.verifyTwoFactorCode(userId, code);

            expect(result).toBe(false);
            expect(tokenRepository.findToken).toHaveBeenCalledWith(
                userId,
                code,
                TokenCodeType.TWO_FACTOR_AUTHENTICATION
            );
            expect(tokenRepository.deleteToken).not.toHaveBeenCalled();
        });

        it('should return false for an expired code', async () => {
            const userId = 'someUserId';
            const code = '123456';
            const mockToken = createMockTokenEntity({ userId, code, expiresAt: Date.now() - 10000 });

            jest.spyOn(tokenRepository, 'findToken').mockResolvedValue(mockToken);
            jest.spyOn(tokenRepository, 'deleteToken').mockResolvedValue(undefined);

            const result = await service.verifyTwoFactorCode(userId, code);

            expect(result).toBe(false);
            expect(tokenRepository.findToken).toHaveBeenCalledWith(
                userId,
                code,
                TokenCodeType.TWO_FACTOR_AUTHENTICATION
            );
            expect(tokenRepository.deleteToken).toHaveBeenCalledWith(mockToken.id);
        });
    });

    describe('generateAndSendPasswordResetCode', () => {
        it('should generate, save, and send a password reset code', async () => {
            const userId = 'someUserId';
            const email = 'test@example.com';

            jest.spyOn(tokenRepository, 'createToken').mockResolvedValue(createMockTokenEntity());
            jest.spyOn(emailUtil, 'sendEmail').mockResolvedValue({ success: true, messageId: '123' });

            const code = await service.generateAndSendPasswordResetCode(userId, email);

            expect(code).toHaveLength(6);
            expect(tokenRepository.createToken).toHaveBeenCalledWith(
                userId,
                expect.any(String),
                TokenCodeType.PASSWORD_RESET,
                expect.any(Number)
            );
            expect(emailUtil.sendEmail).toHaveBeenCalledWith(email, 'password-reset', { code });
        });
    });

    describe('verifyPasswordResetCode', () => {
        it('should return true for a valid, non-expired password reset code', async () => {
            const userId = 'someUserId';
            const code = '654321';
            const mockToken = createMockTokenEntity({
                userId,
                code,
                type: TokenCodeType.PASSWORD_RESET,
                expiresAt: Date.now() + 10000,
            });

            jest.spyOn(tokenRepository, 'findToken').mockResolvedValue(mockToken);
            jest.spyOn(tokenRepository, 'deleteToken').mockResolvedValue(undefined);

            const result = await service.verifyPasswordResetCode(userId, code);

            expect(result).toBe(true);
            expect(tokenRepository.findToken).toHaveBeenCalledWith(userId, code, TokenCodeType.PASSWORD_RESET);
            expect(tokenRepository.deleteToken).toHaveBeenCalledWith(mockToken.id);
        });

        it('should return false for an invalid password reset code', async () => {
            const userId = 'someUserId';
            const code = 'invalidCode';

            jest.spyOn(tokenRepository, 'findToken').mockResolvedValue(null);

            const result = await service.verifyPasswordResetCode(userId, code);

            expect(result).toBe(false);
            expect(tokenRepository.findToken).toHaveBeenCalledWith(userId, code, TokenCodeType.PASSWORD_RESET);
            expect(tokenRepository.deleteToken).not.toHaveBeenCalled();
        });

        it('should return false for an expired password reset code', async () => {
            const userId = 'someUserId';
            const code = '654321';
            const mockToken = createMockTokenEntity({
                userId,
                code,
                type: TokenCodeType.PASSWORD_RESET,
                expiresAt: Date.now() - 10000,
            });

            jest.spyOn(tokenRepository, 'findToken').mockResolvedValue(mockToken);
            jest.spyOn(tokenRepository, 'deleteToken').mockResolvedValue(undefined);

            const result = await service.verifyPasswordResetCode(userId, code);

            expect(result).toBe(false);
            expect(tokenRepository.findToken).toHaveBeenCalledWith(userId, code, TokenCodeType.PASSWORD_RESET);
            expect(tokenRepository.deleteToken).toHaveBeenCalledWith(mockToken.id);
        });
    });
});
