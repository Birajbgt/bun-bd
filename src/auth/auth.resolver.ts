import { Mutation, Resolver } from '@nestjs/graphql';
import { AuthResponse } from '@/auth/entities/auth-response.entity';

@Resolver(() => String)
export class AuthResolver {
    @Mutation(() => AuthResponse)
    getToken() {
        return { token: 'token' };
    }
}
