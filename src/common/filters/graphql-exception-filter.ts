import {
    Catch,
    HttpException,
    InternalServerErrorException,
    BadRequestException,
    NotFoundException,
    UnauthorizedException,
    ForbiddenException,
    ConflictException,
    UnprocessableEntityException,
} from '@nestjs/common';
import { GqlExceptionFilter } from '@nestjs/graphql';
import { ErrorEnum } from '@/common/enum/error.enum';

@Catch()
export class GraphQLExceptionFilter implements GqlExceptionFilter {
    catch(exception: unknown): any {
        const error =
            exception instanceof HttpException ? exception : new InternalServerErrorException('Internal server error');

        const response = error.getResponse();
        const errorCode = this.mapExceptionToErrorCode(error);

        let message = 'Internal server error';

        if (typeof response === 'string') {
            message = response;
        } else if (typeof response === 'object' && response !== null) {
            const res = response as { message?: string | string[]; errorCode?: string };
            message = Array.isArray(res.message) ? res.message.join(', ') : (res.message ?? message);

            if (res.errorCode) {
                return { success: false, message, errorCode: res.errorCode };
            }
        }

        return {
            success: false,
            message,
            errorCode,
        };
    }

    private mapExceptionToErrorCode(exception: HttpException): string {
        if (exception instanceof BadRequestException) return ErrorEnum.BAD_REQUEST;
        if (exception instanceof UnauthorizedException) return ErrorEnum.UNAUTHORIZED;
        if (exception instanceof ForbiddenException) return ErrorEnum.FORBIDDEN;
        if (exception instanceof NotFoundException) return ErrorEnum.NOT_FOUND;
        if (exception instanceof ConflictException) return ErrorEnum.CONFLICT;
        if (exception instanceof UnprocessableEntityException) return ErrorEnum.UNPROCESSABLE_ENTITY;
        return ErrorEnum.INTERNAL_SERVER_ERROR;
    }
}
