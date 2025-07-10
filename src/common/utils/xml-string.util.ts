// src/common/utils/xml-file-reader.util.ts

import { Injectable } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";

@Injectable()
export class XmlFileReader {
  private readonly rootDir: string;

  constructor() {
    // You can customize this directory path if needed
    // this.rootDir = path.join(__dirname, "../xml");
    this.rootDir = path.join(process.cwd(), "src", "xml");
  }

  /**
   * Reads an XML file from the rootDir and returns its content as a string
   * @param filename Name of the XML file (e.g., 'lowFare.xml')
   * @returns Promise<string>
   */
  async readXmlFile(filename: string): Promise<string> {
    const filePath = path.join(this.rootDir, filename);

    return new Promise<string>((resolve, reject) => {
      fs.readFile(filePath, "utf8", (err, data) => {
        if (err) {
          reject(new Error(`Error reading XML file: ${err.message}`));
        } else {
          resolve(data);
        }
      });
    });
  }
}
