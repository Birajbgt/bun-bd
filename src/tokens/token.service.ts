import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { TokenRepository } from '@/tokens/token.repository';
import { TokenCodeType } from '@/common/enum/token.enum';
import { EmailUtil } from '@/common/utils/email.util';
import { UserRole } from '@/common/enum/user.enum';
import { TokenEntity } from '@/tokens/token.entity';
import * as process from 'node:process';

@Injectable()
export class TokenService {
    private readonly logger = new Logger(TokenService.name);

    constructor(
        private readonly tokenRepo: TokenRepository,
        private readonly emailUtil: EmailUtil
    ) {}

    async generateAndSendTwoFactorCode(userId: string, email: string, role: UserRole): Promise<string> {
        const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
        const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes from now

        await this.tokenRepo.createToken(userId, code, TokenCodeType.TWO_FACTOR_AUTHENTICATION, expiresAt, role);

        await this.emailUtil.sendEmail(email, 'two-factor-auth', { code });

        this.logger.log(`Generated and sent 2FA code for user ${userId} to ${email}`);
        return code;
    }

    async verifyTwoFactorCode(userId: string, code: string): Promise<boolean> {
        const token = await this.tokenRepo.findToken(userId, code, TokenCodeType.TWO_FACTOR_AUTHENTICATION);

        if (!token) {
            this.logger.warn(`2FA code not found for user ${userId}`);
            return false;
        }

        if (token.expiresAt < Date.now()) {
            this.logger.warn(`2FA code expired for user ${userId}`);
            await this.tokenRepo.deleteToken(token.id);
            return false;
        }

        await this.tokenRepo.deleteToken(token.id);
        this.logger.log(`2FA code verified for user ${userId}`);
        return true;
    }

    async generateAndSendPasswordResetCode(userId: string, email: string, role: UserRole): Promise<string> {
        const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
        const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes from now

        await this.tokenRepo.createToken(userId, code, TokenCodeType.PASSWORD_RESET, expiresAt, role);

        await this.emailUtil.sendEmail(email, 'password-reset', { code });

        this.logger.log(`Generated and sent password reset code for user ${userId} to ${email}`);
        return code;
    }

    async verifyPasswordResetCode(userId: string, code: string): Promise<boolean> {
        const token = await this.tokenRepo.findToken(userId, code, TokenCodeType.PASSWORD_RESET);

        if (!token) {
            this.logger.warn(`Password reset code not found for user ${userId}`);
            return false;
        }

        if (token.expiresAt < Date.now()) {
            this.logger.warn(`Password reset code expired for user ${userId}`);
            await this.tokenRepo.deleteToken(token.id);
            return false;
        }

        await this.tokenRepo.deleteToken(token.id);
        this.logger.log(`Password reset code verified for user ${userId}`);
        return true;
    }

    async generateOtp(userId: string, email: string, role: UserRole, frontendUrl: string): Promise<string> {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = Date.now() + 5 * 60 * 1000;

        await this.tokenRepo.createToken(userId, code, TokenCodeType.FORGET_PASSWORD, expiresAt, role);

        const baseUrl = frontendUrl.replace(/\/$/, '');

        const link = `${baseUrl}/reset-password?t=${code}`;
        await this.emailUtil.sendEmail(email, 'forget-password', { link });

        this.logger.log(`Generated and sent forget password code for user ${userId} to ${email}`);
        return code;
    }

    async generateOtpAndPassword(userId: string, email: string, role: UserRole, password: string): Promise<string> {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = Date.now() + 5 * 60 * 1000;

        await this.tokenRepo.createToken(userId, code, TokenCodeType.FORGET_PASSWORD, expiresAt, role);

        const link = `${process.env.FRONTEND_URL}/reset-password?t=${code}`;
        await this.emailUtil.sendEmail(email, 'guest-user', { link, password });

        this.logger.log(`Generated and sent forget password code for user ${userId} to ${email}`);
        return code;
    }
    async validateOtp(code: string): Promise<TokenEntity> {
        const token = await this.tokenRepo.findTokenByCode(code, TokenCodeType.FORGET_PASSWORD);
        if (!token) {
            throw new UnauthorizedException('Token not found.');
        }
        if (token.expiresAt < Date.now()) {
            await this.tokenRepo.deleteToken(token.id);
            throw new UnauthorizedException();
        }
        await this.tokenRepo.deleteToken(token.id);
        return token;
    }
}
