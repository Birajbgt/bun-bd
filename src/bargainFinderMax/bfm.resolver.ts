import { Resolver, Query, Args } from "@nestjs/graphql";
import { SabreService } from "@/bargainFinderMax/bfm.service";
import { BfmSearchInput } from "@/bargainFinderMax/input/bfm-search.input";

@Resolver()
export class SabreResolver {
  constructor(private readonly sabreService: SabreService) {}

  @Query(() => String, { description: "Raw JSON as string" })
  async searchFlights(@Args("input") input: BfmSearchInput): Promise<string> {
    const result = await this.sabreService.searchFlights(input);
    return JSON.stringify(result); // or map to GraphQL type
  }
}
