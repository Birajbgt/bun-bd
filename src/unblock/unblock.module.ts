import { Module } from '@nestjs/common';
import { UnblockController } from '@/unblock/unblock.controller';
import { UnblockService } from '@/unblock/unblock.service';

@Module({
    imports: [],
    controllers: [UnblockController],
    providers: [UnblockService],
    exports: [UnblockService],
})
export class UnblockModule {}
