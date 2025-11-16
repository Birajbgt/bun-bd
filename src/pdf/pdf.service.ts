import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import { promises as fsPromises } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { UploadService } from '@/upload/upload.service';

@Injectable()
export class PdfService {
    private readonly logger = new Logger(PdfService.name);

    constructor(private readonly uploadService: UploadService) {}

    private async convertHtmlToPdfBase(
        htmlPath: string | undefined,
        prefix: string
    ): Promise<{ pdfUrl: string; objectName: string }> {
        if (!htmlPath) throw new Error('htmlPath is required');

        const GOTENBERG_URL = 'https://gotenberg.gotravelpartner.com.au/forms/chromium/convert/html';

        const outDir = path.dirname(htmlPath);
        await fsPromises.mkdir(outDir, { recursive: true });

        const pdfFileName = `${prefix}-${randomUUID()}.pdf`;
        const pdfPath = path.join(outDir, pdfFileName);

        const form = new FormData();
        form.append('files', fs.createReadStream(htmlPath), {
            filename: path.basename(htmlPath),
            contentType: 'text/html',
        });

        try {
            //
            // 1. Convert HTML → PDF (Gotenberg)
            //
            const res = await axios.post(GOTENBERG_URL, form, {
                headers: { ...form.getHeaders() },
                responseType: 'arraybuffer',
                timeout: 120000,
                maxContentLength: Infinity,
            });

            await fsPromises.writeFile(pdfPath, Buffer.from(res.data));
            this.logger.log(`HTML converted to PDF: ${pdfPath}`);

            const fakeMulterFile: Express.Multer.File = {
                fieldname: 'file',
                originalname: pdfFileName,
                encoding: '7bit',
                mimetype: 'application/pdf',
                buffer: Buffer.from(res.data),
                size: res.data.length,
                destination: '',
                filename: pdfFileName,
                path: pdfPath,
                stream: fs.createReadStream(pdfPath),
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
