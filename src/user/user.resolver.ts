import { UserInput } from '@/user/user.schema';
import { UserEntity } from '@/user/user.entity';
import { UserService } from '@/user/user.service';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';

@Resolver(() => UserEntity)
export class UserResolver {
    constructor(private readonly service: UserService) {}

    @Query(() => [UserEntity], { nullable: true })
    getUsers() {
        return this.service.getUsers();
    }

    @Mutation(() => UserEntity)
    async createUser(
        @Args('userInput', { type: () => UserInput }) userInput: UserInput
    ): Promise<UserEntity> {
        return await this.service.createUser(userInput);
    }
}
