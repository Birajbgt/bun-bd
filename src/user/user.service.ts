import { Injectable, Logger } from '@nestjs/common';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { CreateUserInput } from './user.schema';
import { UserEntity } from './user.entity';
import { UserRepository } from './user.repository';

@Injectable()
export class UserService {
    private readonly logger = new Logger(UserService.name);

    constructor(
        private readonly userRepo: UserRepository,
        private readonly bcryptUtil: BcryptUtil
    ) {}

    async createUser(input: CreateUserInput): Promise<string> {
        try {
            const hashedPassword = await this.bcryptUtil.hashPassword(input.password);
            const user = await this.userRepo.createUser({
                email: input.email,
                hashedPassword,
            });
            return user.id;
        } catch (error) {
            this.logger.error('Error creating user:', error);
            throw error;
        }
    }

    async getUserById(id: string): Promise<UserEntity | null> {
        try {
            return await this.userRepo.getUserById(id);
        } catch (error) {
            this.logger.error('Error retrieving user by ID:', error);
            throw error;
        }
    }
}
