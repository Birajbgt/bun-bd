import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TokenEntity } from '@/tokens/token.entity';
import { TokenCodeType } from '@/common/enum/token.enum';
import { UserRole } from '@/common/enum/user.enum';

@Injectable()
export class TokenRepository {
    private readonly logger = new Logger(TokenRepository.name);

    constructor(private readonly dataSource: DataSource) {}

    async createToken(
        userId: string,
        code: string,
        type: TokenCodeType,
        expiresAt: number,
        role: UserRole
    ): Promise<TokenEntity> {
        try {
            const tokenRepo = this.dataSource.getRepository(TokenEntity);
            const token = tokenRepo.create({
                userId,
                user_role: role,
                code,
                type,
                expiresAt,
            });
            return await tokenRepo.save(token);
        } catch (error) {
            this.logger.error('Error creating token:', error);
            throw error;
        }
    }

    async findToken(userId: string, code: string, type: TokenCodeType): Promise<TokenEntity | null> {
        try {
            const tokenRepo = this.dataSource.getRepository(TokenEntity);
            return await tokenRepo.findOne({
                where: {
                    userId,
                    code,
                    type,
                },
            });
        } catch (error) {
            this.logger.error('Error finding token:', error);
            throw error;
        }
    }

    async deleteToken(id: string): Promise<void> {
        try {
            const tokenRepo = this.dataSource.getRepository(TokenEntity);
            await tokenRepo.delete(id);
        } catch (error) {
            this.logger.error('Error deleting token:', error);
            throw error;
        }
    }
    async findTokenByCode(code: string, type: TokenCodeType): Promise<TokenEntity | null> {
        try {
            const tokenRepo = this.dataSource.getRepository(TokenEntity);
            this.logger.debug('Found token:', tokenRepo);
            return await tokenRepo.findOne({
                where: {
                    code,
                    type,
                },
            });
        } catch (error) {
            this.logger.error('Error finding token:', error);
            throw error;
        }
    }
}
