import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UserEntity } from '@/user/user.entity';

@Injectable()
export class UserRepository {
    private readonly logger = new Logger(UserRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createUser(data: Partial<UserEntity>): Promise<UserEntity> {
        const userRepo = this.dataSource.getRepository(UserEntity);
        const ifExists = await userRepo.findOne({ where: { email: data.email } });
        if (ifExists) {
            throw new Error('User with this email already exists');
        }
        try {
            const user = userRepo.create(data);
            return await userRepo.save(user);
        } catch (error) {
            this.logger.error('Error creating user:', error);
            throw error;
        }
    }

    async getAllUsers(limit?: number, offset?: number): Promise<[users: UserEntity[], total: number]> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            return await userRepo.findAndCount({
                skip: offset,
                take: limit,
                order: {
                    createdAt: 'DESC',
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
                    'createdAt',
                    'address',
                    'dateOfBirth',
                    'gender',
                    'secondaryPhone',
                    'secondaryEmail',
                    'travelDocument',
                    'travelDocumentExpireTimestamp',
                    'createdAt',
                    'isBlocked',
                    'isPhoneVerified',
                    'isEmailVerified',
                    'twoFactorEnabled',
                ],
            });
        } catch (error) {
            this.logger.error('Error fetching agents:', error);
            throw error;
        }
    }

    async findAllIds(): Promise<{ id: string }[]> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            return await userRepo.find({ select: ['id'] });
        } catch (error) {
            this.logger.error('Error fetching all user ids:', error);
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
                    'travelDocument',
                    'travelDocumentExpireTimestamp',
                    'createdAt',
                    'secondaryPhone',
                    'secondaryEmail',
                    'permissions',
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

    async updateTwoFactorStatus(id: string, enable: boolean): Promise<void> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            await userRepo.update(id, { twoFactorEnabled: enable });
        } catch (error) {
            this.logger.error(`Error updating 2FA status for user ${id}:`, error);
            throw error;
        }
    }
    async getUserIdAndHashedPasswordByEmail(
        email: string
    ): Promise<Pick<
        UserEntity,
        'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email' | 'isBlocked' | 'blockExpireTimestamp'
    > | null> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            const user = await userRepo.findOne({
                where: { email },
                select: ['id', 'hashedPassword', 'twoFactorEnabled', 'email', 'isBlocked', 'blockExpireTimestamp'],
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

    async findByEmail(email: string): Promise<UserEntity | null> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            const user = await userRepo.findOne({
                where: { email },
            });
            return user || null;
        } catch (error) {
            this.logger.error(`Error finding user by email ${email}:`, error);
            throw error;
        }
    }

    async updatePassword(id: string, newPassword: string): Promise<UserEntity | null> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);

            const user = await userRepo.findOne({ where: { id } });
            if (!user) {
                this.logger.warn(`Admin with ID ${id} not found`);
                return null;
            }
            user.hashedPassword = newPassword;

            await userRepo.save(user);

            return user;
        } catch (error) {
            this.logger.error(`Error updating password for admin ${id}:`, error);
            throw error;
        }
    }

    async updateProfile(id: string, input: Partial<UserEntity>): Promise<UserEntity | null> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            let user = await userRepo.findOne({ where: { id } });
            if (!user) {
                this.logger.warn(`User with ID ${id} not found`);
                return null;
            }
            userRepo.merge(user, input);
            user = await userRepo.save(user);

            return user;
        } catch (error) {
            this.logger.error(`Error updating profile for user ${id}:`, error);
            throw error;
        }
    }

    async deleteUser(id: string): Promise<boolean> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            const result = await userRepo.delete(id);
            const affected = result?.affected ?? 0;

            return affected > 0;
        } catch (error) {
            this.logger.error(`Error deleting user ${id}:`, error);
            throw error;
        }
    }

    async blockUser(id: string, blockExpireTimestamp: number): Promise<void> {
        const userRepo = this.dataSource.getRepository(UserEntity);

        const user = await userRepo.findOne({ where: { id } });
        if (!user) {
            throw Error(`User with id ${id} not found.`);
        }
        try {
            await userRepo.update(id, { isBlocked: true, blockExpireTimestamp });
        } catch (error) {
            this.logger.error(`Error blocking user ${id}:`, error);
            throw error;
        }
    }

    async unblockUser(id: string): Promise<void> {
        try {
            const userRepo = this.dataSource.getRepository(UserEntity);
            await userRepo.update(id, { isBlocked: false, blockExpireTimestamp: null });
        } catch (error) {
            this.logger.error(`Error unblocking user ${id}:`, error);
            throw error;
        }
    }

    async updatePermissions(id: string, permissions: string[]): Promise<UserEntity> {
        const userRepo = this.dataSource.getRepository(UserEntity);
        const user = await userRepo.findOne({ where: { id } });
        if (!user) {
            throw new Error(`User with ID ${id} not found`);
        }
        user.permissions = permissions;
        return userRepo.save(user);
    }
}
