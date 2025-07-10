import axios, { AxiosRequestConfig, AxiosResponse } from "axios";
import { Injectable } from "@nestjs/common";
import { XmlFileReader } from "@/common/utils/xml-string.util";
import * as cheerio from "cheerio";
import { getEnv } from "@/common/utils/getenv.util";

interface SabreTokenResponse {
  access_token: string;
}
@Injectable()
export class SabreUtils {
  constructor(private readonly xmlFileReader: XmlFileReader) {}

  async getRestToken(): Promise<SabreTokenResponse | null> {
    try {
      const data = `grant_type=password&username=${getEnv("SABRE_USERNAME")}-${getEnv("SABRE_ORG")}-AA&password=${getEnv("SABRE_PASSWORD")}`;
      const config: AxiosRequestConfig = {
        method: "post",
        maxBodyLength: Number.POSITIVE_INFINITY,
        url: ` ${getEnv("SABRE_REST_API_URL")}/v3/auth/token`,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${getEnv("SABRE_CRENDETIALS")}`,
        },
        data: data,
      };

      const res: AxiosResponse<SabreTokenResponse> =
        await axios.request(config);

      return { access_token: res.data.access_token };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Axios error:", error.response?.data || error.message);
      } else {
        console.error("Unknown error:", error);
      }
      return null;
    }
  }

  async getSoapToken(): Promise<SabreTokenResponse | null> {
    try {
      let xmlPayload = await this.xmlFileReader.readXmlFile("/sabre/token.xml");
      // Replace placeholders with environment values
      xmlPayload = xmlPayload
        .replace(/{{SABRE_USERNAME}}/g, getEnv("SABRE_USERNAME"))
        .replace(/{{SABRE_PASSWORD}}/g, getEnv("SABRE_PASSWORD"))
        .replace(/{{SABRE_ORG}}/g, getEnv("SABRE_ORG"));
      const response = await axios.post(
        getEnv("SABRE_SOAP_API_URL"),
        xmlPayload,
        {
          headers: {
            "Content-Type": "text/xml",
            Accept: "text/xml",
            SOAPAction: '"SessionCreateRQ"',
          },
        },
      );
      console.log("respone", response.data);
      // 3. Clean the response
      const xmlData = response.data;

      const $ = cheerio.load(xmlData, { xmlMode: true });

      let accessToken = $("wsse\\:BinarySecurityToken").text().trim();

      if (!accessToken) {
        accessToken = $("BinarySecurityToken").text().trim();
      }

      if (!accessToken) {
        console.warn("Security token not found in response");
        return null;
      }
      return { access_token: accessToken };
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
