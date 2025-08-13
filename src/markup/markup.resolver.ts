import { Resolver } from '@nestjs/graphql';

import { Logger } from '@nestjs/common';

@Resolver()
export class MarkupResolver {
    private readonly logger = new Logger(MarkupResolver.name);

}
