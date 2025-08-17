import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MarkupRepository {
    private readonly logger = new Logger(MarkupRepository.name);
    constructor() {}


}
