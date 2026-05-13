import { Mutation, Resolver, Args, Context } from '@nestjs/graphql';
import {
    ChangePasswordRequest,
    ChangePasswordResponse,
    GoogleLoginResponse,
    InitiateForgotPasswordRequest,
    LoginInput,
    LoginResponse,
    RefreshTokenInput,
    TwoFactorAuthInput,
    ValidateForgotPasswordRequest,
    VerifyTwoFactorAuthInput,
} from '@/auth/auth.schema';
import { AuthService } from '@/auth/auth.service';
import {
    UnauthorizedException,
    InternalServerErrorException,
    Logger,
    ForbiddenException,
    UseGuards,
} from '@nestjs/common';
import { CommonResponse } from '@/common/schemas/common.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { GuestUser } from '@/pnr/pnr.schema';

@Resolver()
export class AuthResolver {
    private readonly logger = new Logger(AuthResolver.name);

    constructor(private readonly authService: AuthService) {}

    @Mutation(() => LoginResponse)
    async login(@Args('input') input: LoginInput): Promise<LoginResponse> {
        try {
            const token = await this.authService.login(input);
            return {
                success: true,
                message: 'Login Success',
                accessToken: token.accessToken,
                refreshToken: token.refreshToken,
            };
        } catch (error) {
            if (error instanceof UnauthorizedException || error instanceof ForbiddenException) {
                throw error;
            }
            this.logger.error('Unexpected error during login:', error);
            throw new InternalServerErrorException('Failed to login');
        }
    }

    @Mutation(() => LoginResponse)
    async refreshToken(@Args('input') input: RefreshTokenInput): Promise<LoginResponse> {
        try {
            const token = await this.authService.refreshToken(input.refreshToken);
            return {
                success: true,
                message: 'Token Refreshed Successfully',
                accessToken: token.accessToken,
                refreshToken: token.refreshToken,
            };
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            this.logger.error('Unexpected error during token refresh:', error);
            throw new InternalServerErrorException('Failed to refresh token');
        }
    }

    @Mutation(() => CommonResponse)
    async enableTwoFactorAuth(@Args('input') input: TwoFactorAuthInput): Promise<CommonResponse> {
        try {
            await this.authService.setTwoFactorAuthStatus(input.email, input.role, input.enable);
            return {
                success: true,
                message: `Two-factor authentication ${input.enable ? 'enabled' : 'disabled'} successfully.`,
            };
        } catch (error) {
            this.logger.error('Error enabling/disabling 2FA:', error);
            throw new InternalServerErrorException('Failed to update 2FA status');
        }
    }

    @Mutation(() => LoginResponse)
    async verifyTwoFactorAuth(@Args('input') input: VerifyTwoFactorAuthInput): Promise<LoginResponse> {
        try {
            const token = await this.authService.verifyTwoFactorAuth(input.email, input.role, input.code);
            return {
                success: true,
                message: 'Two-factor authentication verified successfully.',
                accessToken: token.accessToken,
                refreshToken: token.refreshToken,
            };
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            this.logger.error('Error verifying 2FA code:', error);
            throw new InternalServerErrorException('Failed to verify 2FA code');
        }
    }
    @Mutation(() => GoogleLoginResponse)
    async loginWithGoogle(@Args('token') token: string) {
        try {
            const login = await this.authService.validateGoogleToken(token);
            return {
                success: true,
                message: 'Login Success',
                accessToken: login.accessToken,
                refreshToken: login.refreshToken,
                user: login.user,
            };
        } catch (error) {
            this.logger.error('Unexpected error during login with Google');
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to login with Google');
        }
    }
    @Mutation(() => String)
    async initiateForgetPassword(@Args('input') input: InitiateForgotPasswordRequest, @Context() context) {
        const origin = context.req.headers.origin || context.req.headers.referer;
        return this.authService.initiateForgetPassword(input, origin);
    }
    @Mutation(() => String)
    async resetPassword(@Args('input') input: ValidateForgotPasswordRequest) {
        return this.authService.validateAndUpdatePassword(input);
    }

    @Mutation(() => ChangePasswordResponse)
    @UseGuards(JwtAuthGuard)
    async changePassword(
        @Args('input') input: ChangePasswordRequest,
        @Context() context: { req: any }
    ): Promise<ChangePasswordResponse> {
        const { req } = context;
        try {
            await this.authService.changePassword(input, req);
            return { success: true, message: 'Password updated successfully' };
        } catch (error) {
            return error;
        }
    }

    @Mutation(() => LoginResponse)
    async createGuest(@Args('input') input: GuestUser): Promise<LoginResponse> {
        try {
            const token = await this.authService.createGuestUser(input);
            return {
                success: true,
                message: 'Login Success from Guest',
                accessToken: token.accessToken,
                refreshToken: token.refreshToken,
            };
        } catch (error) {
            if (error instanceof UnauthorizedException || error instanceof ForbiddenException) {
                throw error;
            }
            this.logger.error('Unexpected error during login:', error);
            throw new InternalServerErrorException('Failed to login');
        }
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    async deleteMyProfile(@Context() context: { req: any }): Promise<CommonResponse> {
        const { req } = context;
        try {
            return await this.authService.deleteMyProfile(req);
        } catch (error) {
            return error;
        }
    }
}
