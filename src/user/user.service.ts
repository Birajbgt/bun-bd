import { DataSource } from 'typeorm';
import { UserInput } from '@/user/dtos/user-input.dto';
import { User } from '@/user/entities/user.entity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserService {
    constructor(private readonly dataSource: DataSource) {}

    getUsers(): User {
        return new User();
    }

    createUser(userInput: UserInput): User {
        console.log(userInput);
        return new User();
    }
}
