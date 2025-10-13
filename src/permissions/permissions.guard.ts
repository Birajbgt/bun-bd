import { CanActivate, ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@/common/enum/user.enum';
import { UserTokenPayload } from '@/common/utils/token.util';
import { REQUIRED_PERMISSIONS_KEY, REQUIRED_ROLES_KEY } from '@/permissions/permissions.decorator';
import { PermissionsService } from '@/permissions/permissions.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
    private readonly logger = new Logger(PermissionsGuard.name);

    constructor(
        private readonly reflector: Reflector,
        private readonly jwtService: JwtService,
        private readonly permissionsService: PermissionsService
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(REQUIRED_ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        const requiredPermissions = this.reflector.getAllAndOverride<string[]>(REQUIRED_PERMISSIONS_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles?.length && !requiredPermissions?.length) {
            return true; // No permissions or roles required, access granted.
        }

        const gqlContext = GqlExecutionContext.create(context);
        const req = gqlContext.getContext().req;

        const token = req.headers.authorization?.replace('Bearer ', '').trim();
        if (!token) {
            throw new UnauthorizedException('Missing authentication token.');
        }

        let userPayload: UserTokenPayload;
        try {
            userPayload = this.jwtService.verify<UserTokenPayload>(token, {
                secret: process.env.ACCESS_TOKEN_SECRET,
            });
            req.user = userPayload; // Attach user payload to request
        } catch (error) {
            this.logger.error('JWT verification failed', error);
            throw new UnauthorizedException('Invalid or expired token.');
        }

        // Check for required roles
        if (requiredRoles?.length && !requiredRoles.includes(userPayload.role)) {
            this.logger.warn(
                `User ${userPayload.id} with role ${userPayload.role} tried to access a route requiring roles: ${requiredRoles.join(', ')}`
            );
            return false;
        }

        //  Check for required permissions
        if (requiredPermissions?.length) {
            const userPermissions = await this.permissionsService.getUserPermissions(userPayload.role, userPayload.id);
            const hasAllPermissions = requiredPermissions.every((p) => userPermissions.includes(p));
            if (!hasAllPermissions) {
                this.logger.warn(
                    `User ${userPayload.id} is missing permissions. Required: ${requiredPermissions.join(', ')}`
                );
                return false;
            }
        }

        return true;
    }
}
