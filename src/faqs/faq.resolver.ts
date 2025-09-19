import { Logger, UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver, Query } from '@nestjs/graphql';
import { FaqService } from '@/faqs/faq.service';
import {
    CreateFaqRequest,
    CreateFaqResponse,
    DeleteFaqRequest,
    DeleteFaqResponse,
    GetFaqsResponse,
} from '@/faqs/faq.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class FaqResolver {
    private readonly logger = new Logger(FaqResolver.name);
    constructor(private readonly service: FaqService) {}

    @UseGuards(JwtAuthGuard)
    @Mutation(() => CreateFaqResponse)
    async createFaq(@Args('input') input: CreateFaqRequest): Promise<CreateFaqResponse> {
        try {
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
    async deleteFaq(@Args('input') input: DeleteFaqRequest): Promise<DeleteFaqResponse> {
        try {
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
