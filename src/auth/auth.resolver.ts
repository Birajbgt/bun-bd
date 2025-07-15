import { Mutation, Resolver, Args } from '@nestjs/graphql';
import { LoginInput, LoginResponse } from '@/auth/auth.schema';
import { AuthService } from '@/auth/auth.service';
import { UnauthorizedException, InternalServerErrorException } from '@nestjs/common';

@Resolver()
export class AuthResolver {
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
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            console.error('Unexpected error during login:', error);
            throw new InternalServerErrorException('Failed to login');
        }
    }
}
