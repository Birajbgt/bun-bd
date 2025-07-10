import { Module } from "@nestjs/common";
import { BmfService } from "./bfm.service";
import { BfmResolver } from "./bfm.resolver";
import { SabreUtils } from "@/common/utils/sabre.util";
import { XmlFileReader } from "@/common/utils/xml-string.util"; // if it's a service

@Module({
  providers: [BmfService, BfmResolver, SabreUtils, XmlFileReader],
})
export class BfmModule {}
