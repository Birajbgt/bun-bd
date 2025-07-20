import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UserEntity } from '@/user/user.entity';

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

    async getAllUsers(limit: number, offset: number): Promise<[users: UserEntity[], total: number]> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            return await userRepo.findAndCount({
                skip: offset,
                take: limit,
                select: ['id', 'firstName', 'middleName', 'lastName', 'accountType', 'email', 'nationality', 'phone'],
            });
        } catch (error) {
            this.logger.error('Error fetching agents:', error);
            throw error;
        }
    }

    async getUserById(id: string): Promise<UserEntity | null> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            const user = await userRepo.findOne({
                where: {
                    id,
                },
                select: [
                    'id',
                    'firstName',
                    'middleName',
                    'lastName',
                    'accountType',
                    'email',
                    'nationality',
                    'phone',
                    'address',
                    'dateOfBirth',
                    'gender',
                ],
            });

            if (!user) {
                this.logger.warn(`User not found with ID: ${id}`);
                return null;
            }

            return user;
        } catch (error) {
            this.logger.error('Error fetching user by ID:', error);
            throw error;
        }
    }

    async getUserIdAndHashedPasswordByEmail(email: string): Promise<Pick<UserEntity, 'id' | 'hashedPassword'> | null> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            const user = await userRepo.findOne({
                where: { email },
                select: ['id', 'hashedPassword'],
            });
            if (!user) {
                this.logger.warn(`User not found with email: ${email}`);
                return null;
            }
            return user;
        } catch (error) {
            this.logger.error('Error fetching user by ID:', error);
            throw error;
        }
    }
}
