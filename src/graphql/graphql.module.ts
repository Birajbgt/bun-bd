import { ApolloDriverConfig, ApolloDriver } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'path';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { Request, Response } from 'express';

export type GraphqlContext = {
    req: Request;
    res: Response;
};

@Module({
    imports: [
        GraphQLModule.forRootAsync<ApolloDriverConfig>({
            driver: ApolloDriver,
            imports: [],
            inject: [],
            useFactory: () => {
                return {
                    context: ({ req, res }: GraphqlContext): GraphqlContext => ({
                        req,
                        res,
                    }),
                    autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
                    sortSchema: true,
                    path: '/graphql',
                    playground: false,
                    introspection: process.env.NAMESPACE !== 'production',
                    plugins: [ApolloServerPluginLandingPageLocalDefault()],
                    persistedQueries: false,
                    fieldResolverEnhancers: ['interceptors', 'guards'],
                    subscriptions: {
                        'graphql-ws': true,
                    },
                    formatError: (error) => {
                        const originalError = error.extensions?.originalError as {
                            message: string | string[];
                            details?: any;
                        };
                        let message = error.message || 'Something went wrong';
                        let details = null;
                        if (originalError && typeof originalError === 'object') {
                            if (Array.isArray(originalError.message)) {
                                message = originalError.message.join(', ');
                            } else if (typeof originalError.message === 'string') {
                                message = originalError.message;
                            }
                            if (originalError.details) {
                                details = originalError.details;
                            }
                        }

                        return {
                            message,
                            code: error.extensions?.code || 'INTERNAL_SERVER_ERROR',
                            details,
                        };
                    },
                };
            },
        }),
    ],
})
export class GraphqlModule {}
