import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '@/user/entities/user.entity';
import { UserInput } from '@/user/dtos/user-input.dto';
import { UserService } from '@/user/user.service';

@Resolver(() => User)
export class UserResolver {
    constructor(private readonly service: UserService) {}

    @Query(() => [User], { nullable: true })
    getUsers() {
        return this.service.getUsers();
    }

    @Mutation(() => User)
    createUser(
        @Args('userInput', { type: () => UserInput }) userInput: UserInput,
    ) {
        return this.service.createUser(userInput);
    }
}
