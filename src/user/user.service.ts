import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { UserInput } from '@/user/dtos/user-input.dto';
import { User } from '@/user/entities/user.entity';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class UserService {
    constructor(private readonly dataSource: DataSource) {}

    getUsers(): User {
        return new User();
    }

    async createUser(userInput: UserInput): Promise<User> {
        console.log(userInput);
        const userRepo = this.dataSource.getRepository(User);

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
