import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserRole } from '@/common/enum/user.enum';

export type UserTokenPayload = {
    id: string;
    email: string;
    role: UserRole;
};

@Injectable()
export class TokenUtil {
    private readonly accessTokenSecret: string;
    private readonly refreshTokenSecret: string;
    private readonly accessTokenExpiresIn: string;
    private readonly refreshTokenExpiresIn: string;

    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService
    ) {
        this.accessTokenSecret = this.getEnvOrThrow('ACCESS_TOKEN_SECRET');
        this.refreshTokenSecret = this.getEnvOrThrow('REFRESH_TOKEN_SECRET');
        this.accessTokenExpiresIn = this.getEnvOrThrow('ACCESS_TOKEN_EXPIRES_IN');
        this.refreshTokenExpiresIn = this.getEnvOrThrow('REFRESH_TOKEN_EXPIRES_IN');
    }

    private getEnvOrThrow(key: string): string {
        const value = this.configService.get<string>(key);
        if (!value) {
            throw new Error(`Missing environment variable: ${key}`);
        }
        return value;
    }

    generateAccessToken(payload: UserTokenPayload): string {
        return this.jwtService.sign(payload, {
            secret: this.accessTokenSecret,
            expiresIn: Number(this.accessTokenExpiresIn),
        });
    }

    generateRefreshToken(payload: UserTokenPayload): string {
        return this.jwtService.sign(payload, {
            secret: this.refreshTokenSecret,
            expiresIn: Number(this.refreshTokenExpiresIn),
        });
    }

    verifyToken(token: string, isRefresh = false): UserTokenPayload {
        const secret = isRefresh ? this.refreshTokenSecret : this.accessTokenSecret;
        return this.jwtService.verify<UserTokenPayload>(token, { secret });
    }

    decodeToken(token: string): null | UserTokenPayload {
        return this.jwtService.decode(token);
    }
}
