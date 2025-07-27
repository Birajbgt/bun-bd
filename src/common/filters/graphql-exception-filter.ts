import { Catch, HttpException, InternalServerErrorException } from '@nestjs/common';
import { GqlExceptionFilter } from '@nestjs/graphql';

@Catch()
export class GraphQLExceptionFilter implements GqlExceptionFilter {
    catch(exception: unknown): any {
        const error =
            exception instanceof HttpException ? exception : new InternalServerErrorException('Internal server error');

        const response = error.getResponse();

        let message = 'Internal server error';
        let errorCode = 'INTERNAL_SERVER__ERROR';

        if (typeof response === 'string') {
            message = response;
        } else if (typeof response === 'object' && response !== null) {
            const res = response as { message?: string; errorCode?: string };
            message = res.message ?? message;
            errorCode = res.errorCode ?? errorCode;
        }

        return {
            success: false,
            message,
            errorCode,
        };
    }
}
