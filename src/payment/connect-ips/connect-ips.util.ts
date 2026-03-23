import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as crypto from 'crypto';
import * as forge from 'node-forge';
import type { pki } from 'node-forge';

@Injectable()
export class ConnectIpsUtil {
    private readonly logger = new Logger(ConnectIpsUtil.name);
    private readonly privateKey: string;

    constructor(private readonly configService: ConfigService) {
        const pfxPath = this.configService.get<string>('CIPS_PFX_PATH');
        const pfxPassword = this.configService.get<string>('CIPS_PFX_PASSWORD');

        if (!pfxPath || !pfxPassword) {
            const message = 'ConnectIPS PFX path or password not configured in environment variables.';
            this.logger.error(message);
            throw new Error(message);
        }

        let extractedKey: string | undefined;

        try {
            const pfxBuffer = fs.readFileSync(pfxPath);
            const p12Der = forge.util.createBuffer(pfxBuffer.toString('binary'));
            const p12Asn1 = forge.asn1.fromDer(p12Der);
            const p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, pfxPassword);

            for (const safeContent of p12.safeContents) {
                for (const safeBag of safeContent.safeBags) {
                    if (safeBag.type === forge.pki.oids.keyBag || safeBag.type === forge.pki.oids.pkcs8ShroudedKeyBag) {
                        extractedKey = forge.pki.privateKeyToPem(safeBag.key as pki.PrivateKey);
                    }
                }
            }
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Unknown error';
            this.logger.error('Error while loading ConnectIPS private key', message);
            throw err;
        }

        if (!extractedKey) {
            const message = 'Failed to extract private key from PFX.';
            this.logger.error(message);
            throw new Error(message);
        }

        this.privateKey = extractedKey;
    }

    buildMessage(data: Record<string, string | number>, appendTokenPlaceholder = false, separator = ','): string {
        const parts = Object.entries(data)
            .filter(([key]) => key !== 'TOKEN')
            .map(([key, value]) => `${key}=${value}`);

        if (appendTokenPlaceholder) {
            parts.push('TOKEN=TOKEN');
        }

        return parts.join(separator);
    }

    generateSignature(message: string): string {
        const sign = crypto.createSign('sha256');
        sign.update(message);
        sign.end();

        return sign.sign(this.privateKey, 'base64');
    }
}
