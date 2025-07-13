import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { UserInput } from '@/user/user.schema';
import { UserEntity } from '@/user/user.entity';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class UserService {
    constructor(private readonly dataSource: DataSource) {}

    async createUser(userInput: UserInput): Promise<UserEntity> {
        const userRepo = this.dataSource.getRepository(UserEntity);
        const hashedPassword = await BcryptUtil.hashPassword(userInput.hashedPassword);

        const user = userRepo.create({
            ...userInput,
            hashedPassword,
        });

        return userRepo.save(user);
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
