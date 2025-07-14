import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { CreateUserInput } from '@/user/user.schema';
import { UserEntity } from '@/user/user.entity';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class UserService {
    constructor(
        private readonly dataSource: DataSource,
        private readonly bcryptUtil: BcryptUtil
    ) {}

    async createUser(input: CreateUserInput): Promise<UserEntity> {
        const userRepo = this.dataSource.getRepository(UserEntity);
        const hashedPassword = await this.bcryptUtil.hashPassword(input.password);
        return userRepo.save({
            email: input.email,
            hashedPassword,
        });
    }

    async getUserById(id: string): Promise<UserEntity> {
        const userRepo = this.dataSource.getRepository(UserEntity);
        const user = await userRepo.findOneBy({
            id: id,
        });

        if (!user) {
            throw new Error('User not found');
        }

        return user;
    }
}
