import { JwtService } from '@nestjs/jwt';
import { Injectable } from '@nestjs/common';

@Injectable()
export class TokenUtil {
    constructor(private readonly jwtService: JwtService) {}

    generateToken(payload: any): string {
        return this.jwtService.sign(payload);
    }

    generateRefreshToken(payload: any): string {
        return this.jwtService.sign(payload, {
            expiresIn: '7d',
        });
    }

    verifyToken(token: string): any {
        return this.jwtService.verify(token);
    }

    decodeToken(token: string): any {
        return this.jwtService.decode(token);
    }
}
