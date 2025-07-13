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
        this.accessTokenSecret = this.getEnv('ACCESS_TOKEN_SECRET');
        this.refreshTokenSecret = this.getEnv('REFRESH_TOKEN_SECRET');
        this.accessTokenExpiresIn = this.getEnv('ACCESS_TOKEN_EXPIRES_IN');
        this.refreshTokenExpiresIn = this.getEnv('REFRESH_TOKEN_EXPIRES_IN');
    }

    private getEnv(key: string): string {
        const value = this.configService.get<string>(key);
        if (!value) {
            throw new Error(`Missing environment variable: ${key}`);
        }
        return value;
    }

    generateAccessToken(payload: UserTokenPayload): string {
        return this.jwtService.sign(payload, {
            secret: this.accessTokenSecret,
            expiresIn: this.accessTokenExpiresIn,
        });
    }

    generateRefreshToken(payload: UserTokenPayload): string {
        return this.jwtService.sign(payload, {
            secret: this.refreshTokenSecret,
            expiresIn: this.refreshTokenExpiresIn,
        });
    }

    verifyToken(token: string, isRefresh = false): any {
        const secret = isRefresh ? this.refreshTokenSecret : this.accessTokenSecret;
        return this.jwtService.verify(token, { secret });
    }

    decodeToken(token: string): any {
        return this.jwtService.decode(token);
    }
}
