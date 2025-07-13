import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { UserInput } from '@/user/user.schema';
import { UserEntity } from '@/user/user.entity';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class UserService {
    constructor(private readonly dataSource: DataSource) {}

    getUsers(): UserEntity {
        return new UserEntity();
    }

    async createUser(userInput: UserInput): Promise<UserEntity> {
        console.log(userInput);
        const userRepo = this.dataSource.getRepository(UserEntity);

        const hashedPassword = await BcryptUtil.hashPassword(
            userInput.hashedPassword
        );

        const user = userRepo.create({
            ...userInput,
            hashedPassword,
        });

        return userRepo.save(user);
    }
}
