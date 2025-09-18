import { Logger, UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { FaqService } from '@/faqs/faq.service';
import { CreateFaqRequest, CreateFaqResponse } from '@/faqs/faq.schema';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Resolver()
export class FaqResolver {
    private readonly logger = new Logger(FaqResolver.name);
    constructor(private readonly service: FaqService) {}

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
}
