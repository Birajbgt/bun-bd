import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { UserTokenPayload } from '@/common/utils/token.util';

interface AuthRequest extends Request {
    user?: UserTokenPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
    private readonly logger = new Logger(JwtAuthGuard.name);

    constructor(private readonly jwtService: JwtService) {}

    canActivate(context: ExecutionContext): boolean {
        const gqlContext = GqlExecutionContext.create(context);
        const req = gqlContext.getContext<{ req: AuthRequest }>().req;
        const authHeader = req.headers.authorization;

        if (!authHeader?.startsWith('Bearer ')) {
            this.logger.warn('Missing or invalid authorization header');
            throw new UnauthorizedException('Access denied');
        }

        const token = authHeader.replace('Bearer ', '').trim();

        if (!token) {
            this.logger.warn('Empty token provided');
            throw new UnauthorizedException('Access denied');
        }

        try {
            req.user = this.jwtService.verify<UserTokenPayload>(token, { secret: process.env.ACCESS_TOKEN_SECRET });
            return true;
        } catch (error) {
            this.logger.error(`JWT verification failed: ${error}`);
            throw new UnauthorizedException('Access denied');
        }
    }
}
