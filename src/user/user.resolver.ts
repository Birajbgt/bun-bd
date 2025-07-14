import { CreateUserInput, CreateUserResponse } from '@/user/user.schema';
import { UserEntity } from '@/user/user.entity';
import { UserService } from '@/user/user.service';
import { Args, Mutation, Resolver } from '@nestjs/graphql';

@Resolver(() => UserEntity)
export class UserResolver {
    constructor(private readonly service: UserService) {}

    @Mutation(() => CreateUserResponse)
    async createUser(
        @Args('createUserInput', { type: () => CreateUserInput }) createUserInput: CreateUserInput
    ): Promise<CreateUserResponse> {
        const user = await this.service.createUser(createUserInput);
        return {
            success: true,
            message: 'User created successfully',
            id: user.id,
        };
    }
}
