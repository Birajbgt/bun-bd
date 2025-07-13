import { UserInput } from '@/user/dtos/user-input.dto';
import { User } from '@/user/entities/user.entity';
import { UserService } from '@/user/user.service';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';

@Resolver(() => User)
export class UserResolver {
    constructor(private readonly service: UserService) {}

    @Query(() => [User], { nullable: true })
    getUsers() {
        return this.service.getUsers();
    }

    @Mutation(() => User)
    async createUser(
        @Args('userInput', { type: () => UserInput }) userInput: UserInput
    ): Promise<User> {
        return await this.service.createUser(userInput);
    }
}
