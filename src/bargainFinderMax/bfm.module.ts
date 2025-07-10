import { Module } from "@nestjs/common";
import { SabreResolver } from "@/bargainFinderMax/bfm.resolver";
import { SabreUtils } from "@/common/utils/sabre.util";

@Module({
  providers: [SabreModule, SabreResolver, SabreUtils],
})
export class SabreModule {}
