import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { InternalServerErrorException, Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { join } from 'path';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { Request, Response } from 'express';
import { GraphQLFormattedError } from 'graphql/error';
import { Context } from 'graphql-ws';

export type GraphqlContext = {
    req: Request;
    res: Response;
    user?: any;
};

@Module({
    imports: [
        GraphQLModule.forRootAsync<ApolloDriverConfig>({
            driver: ApolloDriver,
            imports: [JwtModule],
            inject: [JwtService],
            
            useFactory: (jwtService: JwtService) => ({
                context: ({ req, res }: { req?: Request; res?: Response }): GraphqlContext => {
                    if (req && res) {
                        return { req, res };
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
                plugins: [ApolloServerPluginLandingPageLocalDefault({
                    embed: {
                        endpointIsEditable: true, 
                    }
                })],
                persistedQueries: false,
                fieldResolverEnhancers: ['interceptors', 'guards'],
                subscriptions: {
                    'graphql-ws': {
                        onConnect: (
                            ctx: Context<Record<string, unknown> | undefined, unknown>,
                        ): boolean | { user: any } => {
                            try {
                                const connectionParams = ctx.connectionParams as Record<string, unknown> | undefined;

                                if (!connectionParams) {
                                    console.error('Missing connection params');
                                    throw new Error('Missing connection params');
                                }

                                const token =
                                    (connectionParams.authorization as string) ||
                                    (connectionParams.Authorization as string);

                                if (!token) {
                                    console.error('Missing authorization token');
                                    throw new Error('Missing authorization token');
                                }
                                const [tokenType, cleanToken] = token.split(' ');
                                if (tokenType !== 'Bearer' || !cleanToken) {
                                    console.error('Invalid authorization token format');
                                    throw new Error('Invalid authorization token format');
                                }

                                const user = jwtService.verify(cleanToken, {
                                    secret: process.env.ACCESS_TOKEN_SECRET,
                                });

                                ctx['user'] = user || {};
                                return { user };
                            } catch (error) {
                                console.error('Token verification failed:', error.message);
                                return false;
                            }
                        },
                        onDisconnect: () => {
                            console.log('ws disconnected');
                        },
                        context: (ctx: Record<string, unknown>) => {
                            return {
                                user: ctx.user,
                                req: { user: ctx.user },
                            };
                        },
                    },
                },
            }),
        }),
    ],
})
export class GraphqlModule {}
