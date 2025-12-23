import { Controller, Post } from '@nestjs/common';
import { UnblockService } from '@/unblock/unblock.service';

@Controller('unblock')
export class UnblockController {
    constructor(private readonly unblockService: UnblockService) {}

    @Post('check')
    async unblockExpiredUsers() {
        const count = await this.unblockService.autoUnblockExpired();
        return {
            success: true,
            message: `${count} accounts unblocked automatically.`,
        };
    }
}
