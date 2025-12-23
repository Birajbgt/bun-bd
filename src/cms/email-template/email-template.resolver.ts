import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { EmailTemplateService } from './email-template.service';
import { EmailTemplateEntity } from './email-template.entity';
import {
    CreateEmailTemplateRequest,
    EmailTemplateResponse,
    EmailTemplatesResponse,
    UpdateEmailTemplateRequest,
} from './email-template.schema';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserRole } from '@/common/enum/user.enum';
import { CommonResponse } from '@/common/schemas/common.schema';
import { RequiredPermissions } from '@/permissions/permissions.decorator';
import { Permissions } from '@/permissions/permissions.constants';

@Resolver(() => EmailTemplateEntity)
export class EmailTemplateResolver {
    constructor(private readonly service: EmailTemplateService) {}

    @Mutation(() => EmailTemplateResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.EMAIL_CREATE)
    async createEmailTemplate(
        @Args('input') input: CreateEmailTemplateRequest,
        @Context() context: { req: any }
    ): Promise<EmailTemplateResponse> {
        const { req } = context;
        const role = req.user.role;
        if (role !== UserRole.ADMIN) {
            throw new Error('User already exists');
        }

        const template = await this.service.createEmailTemplate(input);

        return {
            success: true,
            message: 'Email Template created successfully',
            template: template,
        };
    }

    @Query(() => [EmailTemplateEntity])
    @RequiredPermissions(Permissions.EMAIL_READ)
    async getAllEmailTemplates(): Promise<EmailTemplateEntity[]> {
        return await this.service.getAllTemplates();
    }

    @Query(() => EmailTemplateEntity, { nullable: true })
    @RequiredPermissions(Permissions.EMAIL_READ)
    async getEmailTemplateById(@Args('id') id: string): Promise<EmailTemplateEntity | null> {
        return await this.service.getTemplateById(id);
    }

    @Query(() => EmailTemplatesResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.EMAIL_READ)
    async getTemplatesByCategory(@Args('categoryId') categoryId: string): Promise<EmailTemplatesResponse> {
        const templates = await this.service.getTemplatesByCategoryId(categoryId);
        return {
            success: true,
            message: 'Templates fetched successfully',
            templates,
        };
    }

    @Mutation(() => CommonResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.EMAIL_DELETE)
    async deleteTemplate(@Args('id') id: string): Promise<CommonResponse> {
        return this.service.deleteTemplateById(id);
    }

    @Mutation(() => EmailTemplateResponse)
    @UseGuards(JwtAuthGuard)
    @RequiredPermissions(Permissions.EMAIL_UPDATE)
    async updateTemplate(@Args('input') input: UpdateEmailTemplateRequest): Promise<EmailTemplateResponse> {
        const template = await this.service.updateTemplateById(input);
        return {
            success: true,
            message: 'Email Template updated successfully',
            template: template,
        };
    }
}
