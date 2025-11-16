import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { UploadService } from '@/upload/upload.service';

@Injectable()
export class PdfService {
    private readonly logger = new Logger(PdfService.name);

    constructor(private readonly uploadService: UploadService) {}

    private async convertHtmlToPdfBase(
        html: string | undefined,
        prefix: string
    ): Promise<{ pdfUrl: string; objectName: string }> {
        if (!html) throw new Error('htmlPath is required');

        const GOTENBERG_URL = 'https://gotenberg.gotravelpartner.com.au/forms/chromium/convert/html';
        const pdfFileName = `${prefix}-${randomUUID()}.pdf`;

        const htmlBuffer = Buffer.from(html, 'utf8');

        const form = new FormData();
        form.append('files', htmlBuffer, {
            filename: 'index.html',
            contentType: 'text/html',
        });

        try {
            const res = await axios.post(GOTENBERG_URL, form, {
                headers: { ...form.getHeaders() },
                responseType: 'arraybuffer',
                timeout: 120000,
                maxContentLength: Infinity,
            });

            const pdfBuffer = Buffer.from(res.data);

            const fakeMulterFile: Express.Multer.File = {
                fieldname: 'file',
                originalname: pdfFileName,
                encoding: '7bit',
                mimetype: 'application/pdf',
                buffer: pdfBuffer,
                size: pdfBuffer.length,
                destination: '',
                filename: pdfFileName,
                path: '',
                stream: undefined as any,
            };

            const { url: pdfUrl, objectName } = await this.uploadService.uploadPublicFile(fakeMulterFile);

            return { pdfUrl, objectName };
        } catch (err) {
            this.logger.error(`Failed to convert or upload PDF (${prefix})`, err);
            throw err;
        }
    }

    async convertHtmlToPdf(htmlPath: string | undefined) {
        return this.convertHtmlToPdfBase(htmlPath, 'pdf');
    }

    async convertHtmlToPdfTicket(htmlPath: string | undefined) {
        return this.convertHtmlToPdfBase(htmlPath, 'ticket');
    }

    async convertHtmlToPdfInvoice(htmlPath: string | undefined) {
        return this.convertHtmlToPdfBase(htmlPath, 'invoice');
    }
}
