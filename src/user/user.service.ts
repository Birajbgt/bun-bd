import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { CreateUserInput, UpdateUserProfileInput } from '@/user/user.schema';
import { UserEntity } from '@/user/user.entity';
import { UserRepository } from '@/user/user.repository';
import { UserAccountType, UserRole } from '@/common/enum/user.enum';
import { plainToClass } from 'class-transformer';
import { assignDefaultPermissions } from '@/common/utils/permission.util';
import { QueryFailedError } from 'typeorm';
import { UpdatePermissionsInput } from '@/admin/admin.schema';
import { AgentEntity } from '@/agent/agent.entity';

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
            const defaultPermissions = assignDefaultPermissions(UserRole.USER);

            const user = await this.userRepo.createUser({
                email: input.email,
                firstName: input.firstName,
                middleName: input.middleName,
                lastName: input.lastName,
                phone: input.phone,
                accountType: UserAccountType.WEB,
                hashedPassword,
                permissions: defaultPermissions,
            });
            return user.id;
        } catch (error) {
            if (error instanceof QueryFailedError) {
                if ((error as any).code === '23505') {
                    const detail = (error as any).detail as string;
                    const match = detail.match(/\(([^)]+)\)=\(([^)]+)\)/);
                    const field = match?.[1] || 'value';
                    const value = match?.[2] || '';
                    throw new Error(`User with ${field} (${value}) already exists`);
                }
            }
            throw error;
        }
    }

    async getAllUsers(limit: number, offset: number): Promise<{ users: UserEntity[]; total: number }> {
        try {
            const [users, total] = await this.userRepo.getAllUsers(limit, offset);
            return { users, total };
        } catch (error) {
            this.logger.error('Error retrieving users:', error);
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

    async getUserIdAndHashedPasswordByEmail(
        email: string
    ): Promise<Pick<
        UserEntity,
        'id' | 'hashedPassword' | 'twoFactorEnabled' | 'email' | 'isBlocked' | 'blockExpireTimestamp'
    > | null> {
        try {
            return await this.userRepo.getUserIdAndHashedPasswordByEmail(email);
        } catch (error) {
            this.logger.error('Error retrieving user by ID:', error);
            throw error;
        }
    }

    async updateTwoFactorStatus(id: string, enable: boolean): Promise<void> {
        try {
            await this.userRepo.updateTwoFactorStatus(id, enable);
        } catch (error) {
            this.logger.error(`Error updating 2FA status for user ${id}:`, error);
            throw error;
        }
    }

    async findByEmail(email: string) {
        try {
            return await this.userRepo.findByEmail(email);
        } catch (error) {
            this.logger.error(`Error finding user by email ${email}:`, error);
            throw error;
        }
    }

    async create(data: Partial<UserEntity>) {
        try {
            const defaultPermissions = assignDefaultPermissions(UserRole.USER);

            return await this.userRepo.createUser({
                email: data.email,
                firstName: data.firstName,
                middleName: data.middleName,
                lastName: data.lastName,
                accountType: data.accountType || UserAccountType.GOOGLE,
                hashedPassword: 'Google_LOGIN',
                isEmailVerified: data.isEmailVerified || true,
                permissions: defaultPermissions,
            });
        } catch (error) {
            this.logger.error('Error creating user:', error);
            throw error;
        }
    }

    async findAllIds(): Promise<{ id: string }[]> {
        try {
            return await this.userRepo.findAllIds();
        } catch (error) {
            this.logger.error('Error fetching all user ids:', error);
            throw error;
        }
    }

    async updateUserPassword(userId: string, hashedPassword: string): Promise<void> {
        await this.userRepo.updatePassword(userId, hashedPassword);
    }

    async updateUserProfile(id: string, input: UpdateUserProfileInput): Promise<UserEntity | null> {
        try {
            const newProfile: Partial<UserEntity> = plainToClass(UserEntity, input);
            return await this.userRepo.updateProfile(id, newProfile);
        } catch (error) {
            this.logger.error(`Error updating profile for user ${id}:`, error);
            throw new InternalServerErrorException('Failed to update profile');
        }
    }

    async deleteMyProfile(id: string): Promise<boolean> {
        try {
            return await this.userRepo.deleteUser(id);
        } catch (error) {
            this.logger.error(`Error deleting user ${id}:`, error);
            throw new InternalServerErrorException('Failed to delete profile');
        }
    }

    async blockUser(id: string, blockExpireTimestamp: number): Promise<void> {
        try {
            await this.userRepo.blockUser(id, blockExpireTimestamp);
        } catch (error) {
            this.logger.error(`Error blocking user ${id}:`, error);
            throw new InternalServerErrorException('Failed to block user');
        }
    }

    async unblockUser(id: string): Promise<void> {
        try {
            await this.userRepo.unblockUser(id);
        } catch (error) {
            this.logger.error(`Error unblocking user ${id}:`, error);
            throw new InternalServerErrorException('Failed to unblock user');
        }
    }
    async updateUserPermission(input: UpdatePermissionsInput): Promise<UserEntity | null> {
        return await this.userRepo.updatePermissions(input.id, input.permission ?? []);
    }
}
