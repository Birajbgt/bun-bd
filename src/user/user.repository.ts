import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UserEntity } from './user.entity';

@Injectable()
export class UserRepository {
    private readonly logger = new Logger(UserRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createUser(data: Partial<UserEntity>): Promise<UserEntity> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            const user = userRepo.create(data);
            return await userRepo.save(user);
        } catch (error) {
            this.logger.error('Error creating user:', error);
            throw error;
        }
    }

    async getUserById(id: string): Promise<UserEntity | null> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            const user = await userRepo.findOneBy({ id });
            if (!user) {
                this.logger.warn(`User not found with id: ${id}`);
                return null;
            }
            return user;
        } catch (error) {
            this.logger.error('Error fetching user by ID:', error);
            throw error;
        }
    }
}
