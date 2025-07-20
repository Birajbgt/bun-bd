import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { InternalServerErrorException, Logger, UnauthorizedException } from '@nestjs/common';
import { CreateUserInput, CreateUserResponse } from './user.schema';
import { UserService } from './user.service';
import { UserEntity } from './user.entity';

@Resolver(() => UserEntity)
export class UserResolver {
    private readonly logger = new Logger(UserResolver.name);

    constructor(private readonly service: UserService) {}

    @Mutation(() => CreateUserResponse)
    async createUser(
        @Args('createUserInput', { type: () => CreateUserInput }) createUserInput: CreateUserInput
    ): Promise<CreateUserResponse> {
        try {
            const id = await this.service.createUser(createUserInput);
            return {
                success: true,
                message: 'User created successfully',
                id: id,
            };
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            this.logger.error('Unexpected error during user creation:', error);
            throw new InternalServerErrorException('Failed to create user');
        }
    }
}
