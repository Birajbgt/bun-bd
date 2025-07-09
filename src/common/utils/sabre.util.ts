import axios, { AxiosRequestConfig, AxiosResponse } from "axios";
import { Injectable } from "@nestjs/common";
import { XmlFileReader } from "@/common/utils/xml-string.util";
import * as cheerio from "cheerio";

interface SabreTokenResponse {
  accessToken: string;
}
@Injectable()
export class SabreUtils {
  constructor(private readonly xmlFileReader: XmlFileReader) {}

  async getRestToken(): Promise<string | null> {
    try {
      const data = `grant_type=password&username=420418-TZ9J-AA&password=ktm33ktm`;
      const config: AxiosRequestConfig = {
        method: "post",
        maxBodyLength: Number.POSITIVE_INFINITY,
        url: `https://api.cert.platform.sabre.com/v3/auth/token`,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic SDVXTC1TYWJyZUpWTnBsT1RBOlJmd24yYW4w`,
        },
        data: data,
      };

      const res: AxiosResponse<SabreTokenResponse> =
        await axios.request(config);

      return res.data.accessToken;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Axios error:", error.response?.data || error.message);
      } else {
        console.error("Unknown error:", error);
      }
      return null;
    }
  }

  async getSoapToken() {
    try {
      const xmlPayload =
        await this.xmlFileReader.readXmlFile("sabre/token.xml");
      const response = await axios.post(
        `https://webservices.cert.platform.sabre.com`,
        xmlPayload,
        {
          headers: {
            "Content-Type": "text/xml",
            Accept: "text/xml",
            SOAPAction: '"SessionCreateRQ"',
          },
        },
      );
      // 3. Clean the response
      const xmlData = response.data;

      // 4. Load and parse XML using cheerio
      const $ = cheerio.load(xmlData, { xmlMode: true });

      // const accessToken = $("wsse\\:BinarySecurityToken").text().trim();
      const accessToken = $('*[name="BinarySecurityToken"]').text().trim();

      if (!accessToken) {
        console.warn("Security token not found in response");
        return null;
      }

      return accessToken;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Axios error:", error.response?.data || error.message);
      } else {
        console.error("Unknown error:", error);
      }
      return null;
    }
  }
}
