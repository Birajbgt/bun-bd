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

    private readonly exceptionErrorCodeMap = new Map<Function, ErrorEnum>([
        [BadRequestException, ErrorEnum.BAD_REQUEST],
        [UnauthorizedException, ErrorEnum.UNAUTHORIZED],
        [ForbiddenException, ErrorEnum.FORBIDDEN],
        [NotFoundException, ErrorEnum.NOT_FOUND],
        [ConflictException, ErrorEnum.CONFLICT],
        [UnprocessableEntityException, ErrorEnum.UNPROCESSABLE_ENTITY],
    ]);
    private mapExceptionToErrorCode(exception: HttpException): string {
        for (const [ExceptionClass, errorCode] of this.exceptionErrorCodeMap.entries()) {
            if (exception instanceof ExceptionClass) return errorCode;
        }
        return ErrorEnum.INTERNAL_SERVER_ERROR;
    }
}
