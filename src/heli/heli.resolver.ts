import { Resolver } from '@nestjs/graphql';
import { Logger } from '@nestjs/common';

@Resolver()
export class HeliResolver {
    private readonly logger = new Logger(HeliResolver.name);

}