import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { JwtModule } from '@nestjs/jwt';
import { join } from 'path';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { Request, Response } from 'express';
import { GraphQLFormattedError } from 'graphql/error';
import { JwtService } from '@nestjs/jwt';
import { Context } from 'graphql-ws';

export type GraphqlContext = {
    req: Request;
    res: Response;
    user?: any;
};

interface WebSocketContext {
    user?: any;
}

@Module({
    imports: [
        JwtModule,
        GraphQLModule.forRootAsync<ApolloDriverConfig>({
            driver: ApolloDriver,
            useFactory: (jwtService: JwtService) => ({
                context: ({
                    req,
                    res,
                    connection,
                }: {
                    req?: Request;
                    res?: Response;
                    connection?: { context: WebSocketContext };
                }): GraphqlContext => {
                    if (req && res) {
                        return { req, res };
                    }

                    if (connection?.context) {
                        return {
                            req: {} as Request,
                            res: {} as Response,
                            user: connection.context.user,
                        };
                    }

                    return { req: {} as Request, res: {} as Response };
                },
                formatError: (
                    error: GraphQLFormattedError & {
                        extensions?: { code?: string; exception?: unknown; originalError?: unknown };
                    }
                ) => {
                    interface ExceptionShape {
                        message?: string | string[];
                        errorCode?: string;
                        details?: unknown;
                    }

                    const exception: ExceptionShape =
                        (error.extensions?.exception as ExceptionShape) ??
                        (error.extensions?.originalError as ExceptionShape) ??
                        {};

                    const message =
                        typeof exception.message === 'string'
                            ? exception.message
                            : Array.isArray(exception.message)
                              ? exception.message.join(', ')
                              : (error.message ?? 'Something went wrong');

                    return {
                        success: false,
                        message,
                        errorCode: exception.errorCode ?? error.extensions?.code ?? 'INTERNAL_SERVER_ERROR',
                        details: exception.details ?? null,
                    };
                },
                autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
                sortSchema: true,
                path: '/graphql',
                playground: false,
                introspection: process.env.NAMESPACE !== 'production',
                plugins: [ApolloServerPluginLandingPageLocalDefault()],
                persistedQueries: false,
                fieldResolverEnhancers: ['interceptors', 'guards'],
                subscriptions: {
                    'graphql-ws': {
                        onConnect: (
                            ctx: Context<Record<string, unknown> | undefined, unknown>
                        ): Record<string, unknown> | void => {
                            // const connectionParams = ctx.connectionParams as Record<string, unknown> | undefined;
                            //
                            // if (!connectionParams) {
                            //     throw new Error('Missing connection params');
                            // }
                            //
                            // const token =
                            //     (connectionParams.authorization as string) ||
                            //     (connectionParams.Authorization as string);
                            //
                            // if (!token) {
                            //     throw new Error('Missing authorization token');
                            // }
                            //
                            // try {
                            //     const cleanToken = token.replace('Bearer ', '').trim();
                            //     const user = jwtService.verify(cleanToken, {
                            //         secret: process.env.ACCESS_TOKEN_SECRET,
                            //     });
                            //
                            //     return { user };
                            // } catch {
                            //     throw new Error('Invalid authorization token');
                            // }
                        },
                    },
                },
            }),
        }),
    ],
})
export class GraphqlModule {}
