import { Resolver, Query, Args } from "@nestjs/graphql";
import { BmfService } from "@/bargainFinderMax/bfm.service";
import { BfmSearchInput } from "@/bargainFinderMax/input/bfm-search.input";

@Resolver()
export class BfmResolver {
  constructor(private readonly sabreService: BmfService) {}

  @Query(() => String)
  async searchFlights(@Args("input") input: BfmSearchInput): Promise<string> {
    const result = await this.sabreService.searchFlights(input);
    return JSON.stringify(result);
  }
}
