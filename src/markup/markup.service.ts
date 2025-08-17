import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MarkupService {
    private readonly logger = new Logger(MarkupService.name);

    constructor() {}


}
