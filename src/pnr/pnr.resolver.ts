import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import {
    AdminPnrResponseOutput,
    AdminPnrResponseOutputById,
    AgencyPnrResponseOutput,
    AgentPnrResponseOutput,
    CreatePnrInput,
    Filter,
    PnrResponseOutput,
    UpdateBookingStatusRequest,
    UpdateSellingPriceRequest,
} from '@/pnr/pnr.schema';
import { PnrService } from '@/pnr/pnr.service';
import { Ticket } from '@/ticket/ticket.schema';
import { ForbiddenException, Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { TokenUtil } from '@/common/utils/token.util';
import { ValidPnrRole } from '@/common/enum/pnr.enum';
import { UserRole } from '@/common/enum/user.enum';
import { AuthService } from '@/auth/auth.service';
import { CommonResponse } from '@/common/schemas/common.schema';

@Resolver()
// @UseGuards(JwtAuthGuard)
export class PnrResolver {
    private readonly logger = new Logger(PnrResolver.name);

    constructor(
        private readonly pnrService: PnrService,
        private readonly tokenUtil: TokenUtil,
        private readonly authService: AuthService
    ) {}

    @Mutation(() => GraphQLJSON)
    async getSabrePnrBody(@Args('input') input: CreatePnrInput, @Context() context: { req: any }): Promise<any> {
        const authHeader = context.req.headers['authorization'];
        if (!authHeader) {
            const user = await this.authService.createGuestUser(input.contactPerson);
            return {
                success: true,
                message: 'Login Success from Guest',
                accessToken: user.accessToken,
                refreshToken: user.refreshToken,
            };
        }

        const token = authHeader.split(' ')[1];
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

    @Mutation(() => GraphQLJSON)
    @UseGuards(JwtAuthGuard)
    async Reissue(@Args('input') input: Ticket, @Context() context: { req: any }): Promise<any> {
        const { req } = context;
        const user = req.user;
        try {
            return await this.pnrService.reissue(input, user);
        } catch (error) {
            this.logger.error('Error in getSabrePnrBody:', error);
            throw error;
        }
    }

    @Mutation(() => GraphQLJSON)
    async airlinePNR(@Args('input') input: Ticket, @Context() context: { req: any }): Promise<any> {
        try {
            return await this.pnrService.updateAirlinePNR(input.PNR_Id);
        } catch (error) {
            this.logger.error('Error in getSabrePnrBody:', error);
            throw error;
        }
    }

    @Query(() => GraphQLJSON)
    getPnrRetrievalBody(@Args('input') input: Ticket): any {
        return this.pnrService.PnrRetrieval(input);
    }
    @Mutation(() => GraphQLJSON)
    // @UseGuards(JwtAuthGuard)
    async deletePnr(@Args('input') input: Ticket, @Context() context: { req: any }): Promise<any> {
        const authHeader = context.req.headers['authorization'];
        if (!authHeader) throw new UnauthorizedException('No Authorization header');
        const token = authHeader.split(' ')[1];
        const decoded = this.tokenUtil.decodeToken(token);
        if (!decoded || !decoded.role) throw new UnauthorizedException('Invalid token');

        // const allowedRoles: string[] = [UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT, UserRole.AGENCY];
        // if (!allowedRoles.includes(decoded.role as string)) {
        //     throw new ForbiddenException('Only admins and agents can cancel bookings');
        // }

        return this.pnrService.deletePnr(input);
    }
    @Query(() => AdminPnrResponseOutputById)
    async getPNRDetailsByPnrId(
        @Args('input') input: Ticket,
        @Context() context: { req: any }
    ): Promise<AdminPnrResponseOutputById> {
        const authHeader = context.req.headers['authorization'];
        if (!authHeader) throw new UnauthorizedException('No Authorization header');
        const token = authHeader.split(' ')[1];
        const decoded = this.tokenUtil.decodeToken(token);
        if (!decoded || !decoded.role) {
            throw new UnauthorizedException('Invalid token');
        }
        const res = await this.pnrService.PnrDetail(input, decoded);
        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
        };
    }
    @Mutation(() => CommonResponse)
    async updateTicketBookingStatus(
        @Args('input') input: UpdateBookingStatusRequest,
        @Context() context: { req: any }
    ): Promise<CommonResponse> {
        const authHeader = context.req.headers['authorization'];
        if (!authHeader) throw new UnauthorizedException('No Authorization header');
        const token = authHeader.split(' ')[1];
        const decoded = this.tokenUtil.decodeToken(token);
        if (!decoded || !decoded.role) {
            throw new UnauthorizedException('Invalid token');
        }
        const res = await this.pnrService.updateBookingStatus(input);
        return {
            success: true,
            message: 'PNR Fetched Successfully',
        };
    }
    @Mutation(() => CommonResponse)
    async updateSellingPrice(
        @Args('input') input: UpdateSellingPriceRequest,
        @Context() context: { req: any }
    ): Promise<CommonResponse> {
        const authHeader = context.req.headers['authorization'];
        if (!authHeader) throw new UnauthorizedException('No Authorization header');
        const token = authHeader.split(' ')[1];
        const decoded = this.tokenUtil.decodeToken(token);
        if (!decoded || !decoded.role) {
            throw new UnauthorizedException('Invalid token');
        }
        const res = await this.pnrService.updateSellingPriceStatus(input);
        return {
            success: true,
            message: 'PNR Fetched Successfully',
        };
    }
    @Query(() => PnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getUserPNRDetail(
        @Context() context: { req: any },
        @Args('limit') limit: number,
        @Args('offset') offset: number,
        @Args('filter', { nullable: true }) filter?: Filter
    ): Promise<PnrResponseOutput> {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };

        const res = await this.pnrService.PnrDetailByUser(user, limit, offset, filter);

        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
            total: res.count,
        };
    }
    @Query(() => PnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getUserPNRDetails(
        @Context() context: { req: any },
        @Args('filter', { nullable: true }) filter?: Filter
    ): Promise<PnrResponseOutput> {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };

        const res = await this.pnrService.AllPnrDetailsByUser(user, filter);

        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
            total: res.count,
        };
    }
    @Query(() => AgentPnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getAgentPNRDetail(
        @Context() context: { req: any },
        @Args('limit') limit: number,
        @Args('offset') offset: number,
        @Args('filter', { nullable: true }) filter?: Filter
    ): Promise<AgentPnrResponseOutput> {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };

        const res = await this.pnrService.PnrDetailsByAgent(user, limit, offset, filter);
        this.logger.log('Successfully retrieve PNRDetail:', res);
        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
            total: res.count,
        };
    }
    @Query(() => AgentPnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getAgentAllPNRDetail(
        @Context() context: { req: any },
        @Args('filter', { nullable: true }) filter?: Filter
    ): Promise<AgentPnrResponseOutput> {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };

        const res = await this.pnrService.AllPnrDetailsByAgent(user, filter);
        this.logger.log('Successfully retrieve PNRDetail:', res);
        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
            total: res.count,
        };
    }
    @Query(() => AgencyPnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getAgencyPNRDetail(
        @Context() context: { req: any },
        @Args('limit') limit: number,
        @Args('offset') offset: number,
        @Args('filter', { nullable: true }) filter?: Filter
    ): Promise<AgencyPnrResponseOutput> {
        this.logger.log('Received filter:', filter);

        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };

        const res: any = await this.pnrService.PnrDetailsByAgency(user, limit, offset, filter);

        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
            total: res.count,
        };
    }

    @Query(() => AgencyPnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getAgencyPNRDetailByID(
        @Context() context: { req: any },
        @Args('limit') limit: number,
        @Args('offset') offset: number,
        @Args('id') id: string,
        @Args('filter', { nullable: true }) filter?: Filter
    ): Promise<AgencyPnrResponseOutput> {
        this.logger.log('Received filter:', filter);

        const userId = id;
        const role = UserRole.AGENCY;
        const user = { id: userId, role: role };

        const res: any = await this.pnrService.PnrDetailsByAgency(user, limit, offset, filter);

        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
            total: res.count,
        };
    }

    @Query(() => AgencyPnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getAgencyAllPNRDetail(
        @Context() context: { req: any },
        @Args('filter', { nullable: true }) filter?: Filter
    ): Promise<AgencyPnrResponseOutput> {
        this.logger.log('Received filter:', filter);

        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };

        const res: any = await this.pnrService.AllPnrDetailsByAgency(user, filter);

        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
            total: res.count,
        };
    }
    @Query(() => AdminPnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getAdminPNRDetail(
        @Context() context: { req: any },
        @Args('limit') limit: number,
        @Args('offset') offset: number,
        @Args('filter', { type: () => Filter, nullable: true }) filter?: Filter
    ): Promise<AdminPnrResponseOutput> {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };
        if (role !== UserRole.ADMIN) {
            throw new UnauthorizedException('Not authorized');
        }
        const res = await this.pnrService.PnrDetailsByAdmin(true, limit, offset, user, filter);
        this.logger.log('Successfully retrieve PNRDetail:', res);
        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
            total: res.count,
        };
    }
    @Query(() => AdminPnrResponseOutput)
    @UseGuards(JwtAuthGuard)
    async getAdminAllPNRDetails(
        @Context() context: { req: any },
        @Args('filter', { type: () => Filter, nullable: true }) filter?: Filter
    ): Promise<AdminPnrResponseOutput> {
        const { req } = context;
        const userId = req.user.id;
        const role = req.user.role;
        const user = { id: userId, role: role };
        if (role !== UserRole.ADMIN) {
            throw new UnauthorizedException('Not authorized');
        }
        const res = await this.pnrService.PnrDetailByAdmin(true, user, filter);
        this.logger.log('Successfully retrieve PNRDetail:', res);
        return {
            success: true,
            message: 'PNR Fetched Successfully',
            pnr: res.data,
            total: res.count,
        };
    }
}
