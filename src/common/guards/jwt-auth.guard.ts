import { CanActivate, ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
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
        const ctx = gqlContext.getContext<{ req?: AuthRequest; user?: UserTokenPayload }>();

        if (ctx.user) {
            return true;
        }

        const req = ctx.req;
        if (!req?.headers) {
            this.logger.warn('No request context found');
            throw new UnauthorizedException({
                message: 'Access denied',
                errorCode: 'UNAUTHORIZED',
            });
        }

        const authHeader = req.headers.authorization;

        if (!authHeader?.startsWith('Bearer ')) {
            this.logger.warn('Missing or invalid authorization header');
            throw new UnauthorizedException({
                message: 'Access denied',
                errorCode: 'UNAUTHORIZED',
            });
        }

        const token = authHeader.replace('Bearer ', '').trim();

        if (!token) {
            this.logger.warn('Empty token provided');
            throw new UnauthorizedException({
                message: 'Access denied',
                errorCode: 'UNAUTHORIZED',
            });
        }

        try {
            req.user = this.jwtService.verify<UserTokenPayload>(token, {
                secret: process.env.ACCESS_TOKEN_SECRET,
            });
            return true;
        } catch (error) {
            this.logger.error(`JWT verification failed: ${String(error)}`);
            throw new UnauthorizedException({
                message: 'Access denied',
                errorCode: 'UNAUTHORIZED',
            });
        }
    }
}
