import { Mutation, Resolver, Args } from '@nestjs/graphql';
import { LoginInput, LoginResponse } from '@/auth/auth.schema';
import { AuthService } from '@/auth/auth.service';

@Resolver()
export class AuthResolver {
    constructor(private readonly authService: AuthService) {}

    @Mutation(() => LoginResponse)
    async login(@Args('input') input: LoginInput): Promise<LoginResponse> {
        return this.authService.login(input);
    }
}
