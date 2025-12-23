import { Logger, UnauthorizedException, UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver, Query, Context } from '@nestjs/graphql';
import { FaqService } from '@/faqs/faq.service';
import {
    CreateFaqRequest,
    CreateFaqResponse,
    DeleteFaqRequest,
    DeleteFaqResponse,
    GetFaqsResponse,
} from '@/faqs/faq.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserRole } from '@/common/enum/user.enum';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';

@Resolver()
export class FaqResolver {
    private readonly logger = new Logger(FaqResolver.name);
    constructor(private readonly service: FaqService) {}

    @UseGuards(JwtAuthGuard)
    @Mutation(() => CreateFaqResponse)
    @RequiredPermissions(Permissions.FAQS_CREATE)
    async createFaq(
        @Args('input') input: CreateFaqRequest,
        @Context() { req }: { req: { user: { role: UserRole } } }
    ): Promise<CreateFaqResponse> {
        try {
            if (req.user.role !== UserRole.ADMIN) {
                throw new UnauthorizedException();
            }

            await this.service.createFaq(input);
            return {
                success: true,
                message: 'Faq created successfully',
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    @Query(() => GetFaqsResponse)
    async getFaqs(): Promise<GetFaqsResponse> {
        try {
            const faqs = await this.service.getAllFaqs();
            return {
                success: true,
                message: 'Faq created successfully',
                faqs,
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    @UseGuards(JwtAuthGuard)
    @Mutation(() => DeleteFaqResponse)
    @RequiredPermissions(Permissions.FAQS_DELETE)
    async deleteFaq(
        @Args('input') input: DeleteFaqRequest,
        @Context() { req }: { req: { user: { role: UserRole } } }
    ): Promise<DeleteFaqResponse> {
        try {
            if (req.user.role !== UserRole.ADMIN) {
                throw new UnauthorizedException();
            }
            await this.service.deleteFaq(input.id);
            return {
                success: true,
                message: 'Faq deleted successfully',
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
}
