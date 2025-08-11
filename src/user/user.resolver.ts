import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { InternalServerErrorException, Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import { CreateUserInput, CreateUserResponse, GetAllUsersResponse, GetUserByIdResponse } from '@/user/user.schema';
import { UserService } from '@/user/user.service';
import { User } from '@/user/user.entity';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver(() => User)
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

    @Query(() => [User])
    @UseGuards(JwtAuthGuard)
    async getAllUsers(@Args('limit') limit: number, @Args('offset') offset: number): Promise<GetAllUsersResponse> {
        try {
            const res = await this.service.getAllUsers(limit, offset);
            return {
                success: true,
                message: 'Users fetched successfully',
                users: res.users,
                total: res.total,
            };
        } catch (error) {
            this.logger.error('Error fetching users:', error);
            throw new InternalServerErrorException('Failed to fetch users');
        }
    }

    @Query(() => User)
    @UseGuards(JwtAuthGuard)
    async getUserById(@Args('id') id: string): Promise<GetUserByIdResponse | null> {
        try {
            const res = await this.service.getUserById(id);
            if (!res) {
                this.logger.error('User not found with id: ' + id + '');
                return null;
            }
            return {
                success: true,
                message: 'User fetched successfully',
                user: res,
            };
        } catch (error) {
            this.logger.error('Error fetching user by id:', error);
            throw new InternalServerErrorException('Failed to fetch user by id');
        }
    }


    @Query(() => GetUserByIdResponse)
    @UseGuards(JwtAuthGuard)
    async getUser(@Context() context: { req: any }): Promise<GetUserByIdResponse> {
        const { req } = context;

        try {
            const userId = req.user.id; // or req.user.sub depending on your payload
            const res = await this.service.getUserById(userId);

            if (!res) {
                return {
                    success: false,
                    message: 'User not found',
                    user: null,
                };
            }
            return {
                success: true,
                message: 'User fetched successfully',
                user: res,
            };
        } catch (error) {
            this.logger.error('Error fetching user by token:', error);
            throw new InternalServerErrorException('Failed to fetch user');
        }
    }
}
