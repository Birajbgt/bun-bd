import { ForbiddenException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import {
    ChangePasswordRequest,
    InitiateForgotPasswordRequest,
    LoginInput,
    ValidateForgotPasswordRequest,
} from '@/auth/auth.schema';
import { UserService } from '@/user/user.service';
import { AdminService } from '@/admin/admin.service';
import { AgentService } from '@/agent/agent.service';
import { AgencyService } from '@/agency/agency.service';
import { TokenUtil, UserTokenPayload } from '@/common/utils/token.util';
import { UserAccountType, UserRole } from '@/common/enum/user.enum';
import { compareSync } from 'bcryptjs';
import { TokenService } from '@/tokens/token.service';
import { OAuth2Client } from 'google-auth-library';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { ConfigService } from '@nestjs/config';
import { AdminEntity } from '@/admin/admin.entity';
import { AgencyEntity } from '@/agency/agency.entity';
import { UserEntity } from '@/user/user.entity';
import { AgentEntity } from '@/agent/agent.entity';
import { GuestUser } from '@/pnr/pnr.schema';
import { PasswordUtil } from '@/common/utils/password-generator.util';

interface AuthDetails {
    id: string;
    hashedPassword: string;
    twoFactorEnabled: boolean;
    email: string;
    blockExpireTimestamp?: number | null;
}

type TokenResponse = {
    accessToken: string;
    refreshToken: string;
};
type GoogleResponse = {
    accessToken: string;
    refreshToken: string;
    user: UserTokenPayload;
};

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);
    private googleClient: OAuth2Client;

    constructor(
        private readonly tokenUtil: TokenUtil,
        private readonly userService: UserService,
        private readonly agencyService: AgencyService,
        private readonly agentService: AgentService,
        private readonly adminService: AdminService,
        private readonly tokenService: TokenService,
        private readonly bcryptUtil: BcryptUtil,
        private configService: ConfigService
    ) {
        this.googleClient = new OAuth2Client(this.configService.get<string>('GOOGLE_CLIENT_ID'));
    }

    async login(input: LoginInput): Promise<TokenResponse> {
        const userDetails = await this.getUserIdAndPasswordBasedOnRole(input.email, input.role);

        if (!userDetails) {
            this.logger.error('Invalid login credentials: User not found.');
            throw new UnauthorizedException('Invalid credentials');
        }
        this.logger.log(userDetails);

        const { id, hashedPassword, twoFactorEnabled, email, blockExpireTimestamp } = userDetails;

        const now = Date.now();
        const blockExpire = blockExpireTimestamp ? Number(blockExpireTimestamp) : null;

        if (blockExpire && blockExpire > now) {
            this.logger.error(
                `Invalid login credentials: User is blocked until ${new Date(blockExpire).toISOString()}`
            );
            throw new UnauthorizedException(`Your account is blocked until ${new Date(blockExpire).toISOString()}`);
        }

        if (blockExpire && blockExpire <= now) {
            switch (input.role) {
                case UserRole.ADMIN:
                    await this.adminService.unblockAdmin(id);
                    break;
                case UserRole.AGENT:
                    await this.agentService.unblockAgent(id);
                    break;
                case UserRole.AGENCY:
                    await this.agencyService.unblockAgency(id);
                    break;
                case UserRole.USER:
                    await this.userService.unblockUser(id);
                    break;
            }
        }

        // Validate password
        const isPasswordValid = compareSync(input.password, hashedPassword);
        if (!isPasswordValid) {
            this.logger.error('Invalid login credentials: Password mismatch.');
            throw new UnauthorizedException('Invalid credentials');
        }

        // Handle 2FA
        if (twoFactorEnabled) {
            await this.tokenService.generateAndSendTwoFactorCode(id, email, input.role);
            throw new ForbiddenException('Two-factor authentication required. A code has been sent to your email.');
        }

        // Issue tokens
        const accessToken = this.tokenUtil.generateAccessToken({
            id,
            email: input.email,
            role: input.role,
        });
        const refreshToken = this.tokenUtil.generateRefreshToken({
            id,
            email: input.email,
            role: input.role,
        });

        return { accessToken, refreshToken };
    }

    async refreshToken(refreshToken: string): Promise<TokenResponse> {
        const decoded = this.tokenUtil.verifyToken(refreshToken, true);
        const { id, email, role } = decoded;

        // Re-fetch user details to check block status
        const userDetails = await this.getUserIdAndPasswordBasedOnRole(email, role);

        if (!userDetails) {
            this.logger.error('Refresh token failed: user not found.');
            throw new UnauthorizedException('Invalid refresh token');
        }

        const { blockExpireTimestamp } = userDetails;
        const now = Date.now();

        if (blockExpireTimestamp && blockExpireTimestamp > now) {
            this.logger.error(
                `Refresh token failed: User is blocked until ${new Date(blockExpireTimestamp).toISOString()}`
            );
            throw new UnauthorizedException('User account is blocked');
        }

        // If previously blocked but expired, unblock
        if (blockExpireTimestamp && blockExpireTimestamp <= now) {
            switch (role) {
                case UserRole.ADMIN:
                    await this.adminService.unblockAdmin(id);
                    break;
                case UserRole.AGENT:
                    await this.agentService.unblockAgent(id);
                    break;
                case UserRole.AGENCY:
                    await this.agencyService.unblockAgency(id);
                    break;
                case UserRole.USER:
                    await this.userService.unblockUser(id);
                    break;
            }
        }

        const newAccessToken = this.tokenUtil.generateAccessToken({
            id,
            email,
            role,
        });
        const newRefreshToken = this.tokenUtil.generateRefreshToken({
            id,
            email,
            role,
        });

        return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    }

    async setTwoFactorAuthStatus(email: string, role: UserRole, enable: boolean): Promise<void> {
        const user = await this.getUserIdAndPasswordBasedOnRole(email, role);

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        switch (role) {
            case UserRole.ADMIN:
                await this.adminService.updateTwoFactorStatus(user.id, enable);
                break;
            case UserRole.AGENT:
                await this.agentService.updateTwoFactorStatus(user.id, enable);
                break;
            case UserRole.AGENCY:
                await this.agencyService.updateTwoFactorStatus(user.id, enable);
                break;
            case UserRole.USER:
                await this.userService.updateTwoFactorStatus(user.id, enable);
                break;
        }
        this.logger.log(`2FA status for user ${user.id} (${role}) set to ${enable}`);
    }

    async verifyTwoFactorAuth(email: string, role: UserRole, code: string): Promise<TokenResponse> {
        const userDetails = await this.getUserIdAndPasswordBasedOnRole(email, role);

        if (!userDetails) {
            throw new UnauthorizedException('User not found.');
        }

        const { id, twoFactorEnabled } = userDetails;

        if (!twoFactorEnabled) {
            throw new UnauthorizedException('Two-factor authentication is not enabled for this account.');
        }

        const isCodeValid = await this.tokenService.verifyTwoFactorCode(id, code);
        if (!isCodeValid) {
            throw new UnauthorizedException('Invalid or expired 2FA code.');
        }

        const accessToken = this.tokenUtil.generateAccessToken({ id, email, role });
        const refreshToken = this.tokenUtil.generateRefreshToken({ id, email, role });

        return { accessToken, refreshToken };
    }

    private async getUserIdAndPasswordBasedOnRole(email: string, role: UserRole): Promise<AuthDetails | null> {
        let user: Pick<
            UserEntity,
            'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email' | 'isBlocked' | 'blockExpireTimestamp'
        > | null;

        switch (role) {
            case UserRole.SUPERADMIN:
            case UserRole.ADMIN:
                user = await this.adminService.getAdminIdAndHashedPasswordByEmail(email);
                break;
            case UserRole.AGENT:
                user = await this.agentService.getAgentIdAndPasswordHashByEmail(email);
                break;
            case UserRole.AGENCY:
                user = await this.agencyService.getAgencyIdAndHashedPasswordByEmail(email);
                break;
            case UserRole.USER:
                user = await this.userService.getUserIdAndHashedPasswordByEmail(email);
                break;
            default:
                this.logger.error('Invalid login role provided.');
                return null;
        }

        if (!user) {
            return null;
        }

        return {
            id: user.id,
            hashedPassword: user.hashedPassword,
            twoFactorEnabled: user.twoFactorEnabled || false,
            email: user.email,
            blockExpireTimestamp: user.blockExpireTimestamp,
        };
    }

    async validateGoogleToken(idToken: string): Promise<GoogleResponse> {
        const ticket = await this.googleClient.verifyIdToken({
            idToken,
            audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
        });

        const payload = ticket.getPayload();

        if (!payload || !payload.email) {
            throw new Error('Invalid Google token or email not returned');
        }
        const { email, email_verified, given_name, family_name } = payload;
        if (!email_verified) {
            throw new Error('Email not verified');
        }

        const user: UserEntity | null = await this.userService.findByEmail(email);

        if (user) {
            if ('isBlocked' in user && user?.isBlocked) {
                throw new Error('User is blocked');
            }

            const userPayload: UserTokenPayload = {
                id: user.id,
                email: user.email,
                role: UserRole.USER,
            };

            return {
                accessToken: this.tokenUtil.generateAccessToken(userPayload),
                refreshToken: this.tokenUtil.generateRefreshToken(userPayload),
                user: userPayload,
            };
        }

        const newUser: UserEntity = await this.userService.create({
            email,
            firstName: given_name,
            lastName: family_name,
            accountType: UserAccountType.GOOGLE,
            hashedPassword: 'GOOGLE_ACCOUNT_USER',
        });

        const newUserPayload: UserTokenPayload = {
            id: newUser.id,
            email: newUser.email,
            role: UserRole.USER,
        };

        return {
            accessToken: this.tokenUtil.generateAccessToken(newUserPayload),
            refreshToken: this.tokenUtil.generateRefreshToken(newUserPayload),
            user: newUserPayload,
        };
    }

    async initiateForgetPassword(input: InitiateForgotPasswordRequest,
    frontendUrl: string,
) {
        const { email, role } = input;
        const user = await this.getUserIdAndPasswordBasedOnRole(input.email, input.role);
        if (!user) {
            throw new UnauthorizedException('User not found.');
        }
        try {
            const sendEmail = await this.tokenService.generateOtp(user.id, user.email, role, frontendUrl);
            this.logger.log(`Sending email to ${sendEmail}`);
            return 'Email sent successfully';
        } catch (error) {
            this.logger.warn(`Initiate for email ${email}`);
            this.logger.error(error);
            throw error;
        }
    }

    async validateAndUpdatePassword(input: ValidateForgotPasswordRequest) {
        const { token, password } = input;

        const tokenData = await this.tokenService.validateOtp(token);
        const { userId, user_role } = tokenData;

        let user: AdminEntity | AgencyEntity | AgentEntity | UserEntity | null;

        switch (user_role) {
            case UserRole.ADMIN:
                user = await this.adminService.getSubAdminById(userId);
                break;
            case UserRole.AGENT:
                user = await this.agentService.getAgentById(userId);
                break;
            case UserRole.AGENCY:
                user = await this.agencyService.getAgencyById(userId);
                break;
            case UserRole.USER:
                user = await this.userService.getUserById(userId);
                break;
            default:
                throw new Error('Unknown role type');
        }

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const hashedPassword = await this.bcryptUtil.hashPassword(password);

        switch (user_role) {
            case UserRole.ADMIN:
                await this.adminService.updateAdminPassword(userId, hashedPassword);
                break;
            case UserRole.AGENT:
                await this.agentService.updateAgentPassword(userId, hashedPassword);
                break;
            case UserRole.AGENCY:
                await this.agencyService.updateAgencyPassword(userId, hashedPassword);
                break;
            case UserRole.USER:
                await this.userService.updateUserPassword(userId, hashedPassword);
                break;
            default:
                throw new Error('Unknown role type');
        }
        return 'Password updated successfully';
    }

    async changePassword(input: ChangePasswordRequest, req: any) {
        const { oldPassword, newPassword } = input;
        const userId = req.user.id;
        const user_role = req.user.role;
        const email = req.user.email;
        this.logger.log(`Change password for userId ${userId}, oldPassword: ${oldPassword}`);

        try {
            let user: Pick<any, 'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email'> | null;
            switch (user_role) {
                case UserRole.ADMIN:
                    user = await this.adminService.getAdminIdAndHashedPasswordByEmail(email);
                    break;
                case UserRole.AGENT:
                    user = await this.agentService.getAgentIdAndPasswordHashByEmail(email);
                    break;
                case UserRole.AGENCY:
                    user = await this.agencyService.getAgencyIdAndHashedPasswordByEmail(email);
                    break;
                case UserRole.USER:
                    user = await this.userService.getUserIdAndHashedPasswordByEmail(email);
                    break;
                default:
                    throw new Error('Unknown role type');
            }

            if (!user) {
                throw new UnauthorizedException('User not found');
            }
            const isOldPasswordValid = await this.bcryptUtil.comparePasswords(oldPassword, user.hashedPassword);
            if (!isOldPasswordValid) {
                throw new UnauthorizedException('Old password is incorrect');
            }
            const hashedPassword = await this.bcryptUtil.hashPassword(newPassword);

            switch (user_role) {
                case UserRole.ADMIN:
                    await this.adminService.updateAdminPassword(userId, hashedPassword);
                    break;
                case UserRole.AGENT:
                    await this.agentService.updateAgentPassword(userId, hashedPassword);
                    break;
                case UserRole.AGENCY:
                    await this.agencyService.updateAgencyPassword(userId, hashedPassword);
                    break;
                case UserRole.USER:
                    await this.userService.updateUserPassword(userId, hashedPassword);
                    break;
                default:
                    throw new Error('Unknown role type');
            }
            return 'Password updated successfully';
        } catch (error) {
            throw error;
        }
    }

    async createGuestUser(input: GuestUser): Promise<TokenResponse> {
        try {
            const password = PasswordUtil.generatePassword();
            this.logger.log(`Creating user with email ${input.email}`);
            const userId = await this.userService.createUser({
                email: input.email,
                firstName: input.firstName,
                middleName: input.middleName,
                lastName: input.lastName,
                password: password,
                phone: input.phone,
            });

            const accessToken = this.tokenUtil.generateAccessToken({
                id: userId,
                email: input.email,
                role: UserRole.USER,
            });

            const refreshToken = this.tokenUtil.generateRefreshToken({
                id: userId,
                email: input.email,
                role: UserRole.USER,
            });
            const sendEmail = await this.tokenService.generateOtpAndPassword(
                userId,
                input.email,
                UserRole.USER,
                password
            );
            this.logger.log(`Sending email to ${sendEmail}`);

            return { accessToken, refreshToken };
        } catch (error) {
            this.logger.error('Error creating guest user:', error);
            throw error;
        }
    }

    async deleteMyProfile(req: any) {
        const userId = req.user.id;
        const userRole = req.user.role;

        try {
            let success: boolean;

            switch (userRole) {
                case UserRole.ADMIN:
                    success = await this.adminService.deleteMyProfile(userId);
                    break;
                case UserRole.AGENT:
                    success = await this.agentService.deleteMyProfile(userId);
                    break;
                case UserRole.AGENCY:
                    success = await this.agencyService.deleteMyProfile(userId);
                    break;
                case UserRole.USER:
                    success = await this.userService.deleteMyProfile(userId);
                    break;
                default:
                    throw new Error('Unknown role type');
            }

            if (!success) {
                this.logger.error(`User not found with id from token: ${userId}`);
                throw new UnauthorizedException('User not found');
            }

            return {
                success: true,
                message: 'User deleted successfully',
            };
        } catch (error) {
            this.logger.error(`Failed to delete user ${userId}: ${error.message}`, error.stack);
            throw error;
        }
    }
}
