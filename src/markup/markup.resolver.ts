import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { User } from '@/user/user.entity';
import { TokenUtil } from '@/common/utils/token.util';
import { CreateAdminMarkupInput } from '@/markup/markup.schema';

@Resolver()
export class MarkupResolver {
    private readonly logger = new Logger(MarkupResolver.name);

    constructor(private readonly tokenUtil: TokenUtil) {}
    @Mutation(() => User)
    @UseGuards(JwtAuthGuard)
    createMarkup(@Context() context: { req: any }, @Args('input') input: CreateAdminMarkupInput) {
        this.logger.log(`createMarkup: ${JSON.stringify(input)}`);
        console.log('createMarkup input:', input);

        const { req } = context;
        const token = req.headers.authorization.split(' ')[1];
        const decode = this.tokenUtil.decodeToken(token);
        console.log('decode', decode);
        const role = decode?.role;
        console.log('role', role);
        console.log(token);

        return req.user;
    }
}
