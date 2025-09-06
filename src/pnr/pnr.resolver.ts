import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { CreatePnrInput, PnrResponseDto, PnrResponseOutput } from '@/pnr/pnr.schema';
import { PnrService } from '@/pnr/pnr.service';
import { Ticket } from '@/ticket/ticket.schema';
import { ForbiddenException, Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { TokenUtil } from '@/common/utils/token.util';
import { ValidPnrRole } from '@/common/enum/pnr.enum';

@Resolver()
@UseGuards(JwtAuthGuard)
export class PnrResolver {
    private readonly logger = new Logger(PnrResolver.name);

    constructor(
        private readonly pnrService: PnrService,
        private readonly tokenUtil: TokenUtil
    ) {}

    @Mutation(() => GraphQLJSON)
    async getSabrePnrBody(@Args('input') input: CreatePnrInput, @Context() context: { req: any }): Promise<any> {
        const authHeader = context.req.headers['authorization'];
        if (!authHeader) throw new UnauthorizedException('No Authorization header');

        const token = authHeader.split(' ')[1]; // Bearer <token>
        const decoded = this.tokenUtil.decodeToken(token);

        if (!decoded || !decoded.role) {
            throw new UnauthorizedException('Invalid token');
        }

        if (!Object.values(ValidPnrRole).includes(decoded.role as unknown as ValidPnrRole)) {
            throw new ForbiddenException('You do not have permission to access this resource');
        }

        try {
            return await this.pnrService.Pnr(input, decoded);
        } catch (error) {
            this.logger.error('Error in getSabrePnrBody:', error);
            throw error;
        }
    }
    @Query(() => GraphQLJSON)
    getPnrRetrievalBody(@Args('input') input: Ticket): any {
        return this.pnrService.PnrRetrieval(input);
    }
    @Mutation(() => String)
    deletePnr(@Args('input') input: Ticket): any {
        return this.pnrService.deletePnr(input);
    }
    @Query(() => GraphQLJSON)
    getPNRDetailsByPnrId(@Args('input') input: Ticket, @Context() context: { req: any }): any {
        const authHeader = context.req.headers['authorization'];
        if (!authHeader) throw new UnauthorizedException('No Authorization header');
        const token = authHeader.split(' ')[1];
        const decoded = this.tokenUtil.decodeToken(token);
        if (!decoded || !decoded.role) {
            throw new UnauthorizedException('Invalid token');
        }
        return this.pnrService.PnrDetails(input, decoded);
    }
    @Query(() => GraphQLJSON)
    getPNRDetails(): any {
        return this.pnrService.AllPnr();
    }

    @Query(() => PnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getPNRDetail(
        @Context() context: { req: any },
        @Args('limit') limit: number,
        @Args('offset') offset: number
    ): Promise<PnrResponseOutput> {
        const { req } = context;
        const userId = req.user.id;

        const res = await this.pnrService.PnrDetailByUser(userId, limit, offset);
        this.logger.log('Successfully retrieve PNRDetail:', res);
        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res,
        };
    }
}
