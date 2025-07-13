import { Mutation, Resolver } from '@nestjs/graphql';
import { LoginResponse } from '@/auth/auth.schema';

@Resolver(() => String)
export class AuthResolver {
    @Mutation(() => LoginResponse)
    login(): LoginResponse {
        return {
            accessToken: 'token',
            refreshToken: 'token',
        };
    }
}
