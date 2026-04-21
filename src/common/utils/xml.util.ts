import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class XMLUtil {
    private readonly rootDir: string;

    constructor() {
        this.rootDir = path.join(__dirname, '../../xml');
    }

    async readXmlFile(filename: string): Promise<string> {
        const filePath = path.join(this.rootDir, filename);

        return fs.promises.readFile(filePath, 'utf8');
    }
}
