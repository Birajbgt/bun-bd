import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as Handlebars from 'handlebars';
import { SentMessageInfo } from 'nodemailer/lib/smtp-transport';

@Injectable()
export class EmailUtil implements OnModuleInit {
    private readonly logger = new Logger(EmailUtil.name);
    private transporter: nodemailer.Transporter;
    private templates: Map<string, { subject: string; html: string; text?: string }> = new Map();
    private compiledTemplates: Map<
        string,
        {
            subject: HandlebarsTemplateDelegate;
            html: HandlebarsTemplateDelegate;
            text?: HandlebarsTemplateDelegate;
        }
    > = new Map();
    private readonly defaultFrom: string;

    constructor(private readonly configService: ConfigService) {
        this.defaultFrom = this.configService.get<string>('EMAIL_FROM') || 'noreply@example.com';
    }

    async onModuleInit() {
        await this.loadTemplates();
        this.transporter = nodemailer.createTransport({
            host: this.configService.get<string>('EMAIL_HOST') || 'smtp.gmail.com',
            port: this.configService.get<number>('EMAIL_PORT') || 587,
            secure: this.configService.get<boolean>('EMAIL_SECURE') || false,
            auth: {
                user: this.configService.get<string>('EMAIL_USER') || '',
                pass: this.configService.get<string>('EMAIL_PASS') || '',
            },
        });
    }

    private async loadTemplates() {
        const templatesDir = this.configService.get<string>('EMAIL_TEMPLATES_PATH');

        if (!templatesDir) {
            this.logger.warn('EMAIL_TEMPLATES_PATH not set, skipping template loading');
            throw new Error('EMAIL_TEMPLATES_PATH not set, skipping template loading');
        }

        try {
            const templateFolders = await fs.readdir(templatesDir, { withFileTypes: true });
            for (const folder of templateFolders) {
                if (folder.isDirectory()) {
                    const templateDir = path.join(templatesDir, folder.name);
                    const configPath = path.join(templateDir, 'config.json');
                    const htmlPath = path.join(templateDir, 'template.html');
                    const textPath = path.join(templateDir, 'template.txt');
                    let config = { name: folder.name, subject: folder.name };
                    try {
                        const configContent = await fs.readFile(configPath, 'utf-8');
                        config = { ...config, ...JSON.parse(configContent) };
                    } catch (error) {
                        this.logger.warn(`No config.json found for template: ${folder.name}`, error);
                    }

                    const htmlContent = await fs.readFile(htmlPath, 'utf-8');
                    let textContent: string | undefined;
                    try {
                        textContent = await fs.readFile(textPath, 'utf-8');
                    } catch (error) {
                        this.logger.debug(`No text template found for: ${folder.name}`, error);
                    }

                    this.templates.set(folder.name, {
                        subject: config.subject,
                        html: htmlContent,
                        text: textContent,
                    });
                    this.compiledTemplates.set(folder.name, {
                        subject: Handlebars.compile(config.subject),
                        html: Handlebars.compile(htmlContent),
                        text: textContent ? Handlebars.compile(textContent) : undefined,
                    });
                }
            }
            this.logger.log(`Loaded ${this.templates.size} email templates`);
        } catch (error) {
            this.logger.error(`Failed to load templates from ${templatesDir}`, error);
        }
    }

    async sendEmail(
        to: string | string[],
        template: string,
        context: Record<string, any> = {},
        subjectOverride?: string
    ) {
        const compiled = this.compiledTemplates.get(template);
        if (!compiled) {
            this.logger.error(`Template '${template}' not found`);
            throw new Error(`Template '${template}' not found`);
        }

        const rendered = {
            subject: compiled.subject(context),
            html: compiled.html(context),
            text: compiled.text ? compiled.text(context) : undefined,
        };

        const subject = subjectOverride || rendered.subject;
        const mailOptions = {
            from: this.defaultFrom,
            to: Array.isArray(to) ? to.join(', ') : to,
            subject: subject,
            html: rendered.html,
            text: rendered.text,
        };

        try {
            const result = (await this.transporter.sendMail(mailOptions)) as SentMessageInfo;
            const toString = Array.isArray(to) ? to.join(', ') : to;
            this.logger.log(`Email sent to ${toString}, Message ID: ${result.messageId}`);
            return {
                success: true,
                messageId: result.messageId,
            };
        } catch (error) {
            const toString = Array.isArray(to) ? to.join(', ') : to;
            this.logger.error(`Failed to send email to ${toString}`, error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }
    async sendEmailWithAttachments(
        to: string | string[],
        template: string,
        context: Record<string, any> = {},
        attachmentsURL: string[],
        subjectOverride?: string
    ) {
        const compiled = this.compiledTemplates.get(template);
        if (!compiled) {
            this.logger.error(`Template '${template}' not found`);
            throw new Error(`Template '${template}' not found`);
        }

        // Render template
        const rendered = {
            subject: compiled.subject(context),
            html: compiled.html(context),
            text: compiled.text ? compiled.text(context) : undefined,
        };

        const subject = subjectOverride || rendered.subject;
        const attachments = (attachmentsURL || []).map((url) => ({
            filename: path.basename(url),
            path: url,
        }));

        const mailOptions = {
            from: this.defaultFrom,
            to: Array.isArray(to) ? to.join(', ') : to,
            subject,
            html: rendered.html,
            text: rendered.text,
            attachments,
        };

        try {
            const info = await this.transporter.sendMail(mailOptions);
            const toString = Array.isArray(to) ? to.join(', ') : to;
            this.logger.log(
                `Email with attachments sent to ${toString}, Message ID: ${info.messageId}`,
            );
            return {
                success: true,
                messageId: info.messageId,
            };
        } catch (error) {
            const toString = Array.isArray(to) ? to.join(', ') : to;
            this.logger.error(`Failed to send email with attachments to ${toString}`, error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }


    getAvailableTemplates() {
        return Array.from(this.templates.keys());
    }
}
