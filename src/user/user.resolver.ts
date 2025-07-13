import { UserInput } from '@/user/user.schema';
import { UserEntity } from '@/user/user.entity';
import { UserService } from '@/user/user.service';
import { Args, Mutation, Resolver } from '@nestjs/graphql';

@Resolver(() => UserEntity)
export class UserResolver {
    constructor(private readonly service: UserService) {}

    @Mutation(() => UserEntity)
    async createUser(@Args('userInput', { type: () => UserInput }) userInput: UserInput): Promise<UserEntity> {
        return await this.service.createUser(userInput);
    }
}
