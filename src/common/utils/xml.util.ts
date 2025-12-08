import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class XMLUtil {
    private readonly rootDir: string;

    constructor() {
        this.rootDir = path.join(process.cwd(), 'src', 'xml', 'dist');
    }
    async readXmlFile(filename: string): Promise<string> {
        const filePath = path.join(this.rootDir, filename);

        return new Promise<string>((resolve, reject) => {
            fs.readFile(filePath, 'utf8', (err, data) => {
                if (err) {
                    reject(new Error(`Error reading XML file: ${err.message}`));
                } else {
                    resolve(data);
                }
            });
        });
    }
}
