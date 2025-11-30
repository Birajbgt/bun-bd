import { Module } from '@nestjs/common';
import { HeliResolver } from '@/heli/heli.resolver';
import { HeliService } from '@/heli/heli.service';
import { HeliRepository } from '@/heli/heli.repository';
import { CommonModule } from '@/common/common.module';
import { NotificationModule } from '@/notification/notification.module';

@Module({
    imports: [CommonModule, NotificationModule],
    providers: [HeliResolver, HeliService, HeliRepository],
    exports: [],
})
export class HeliModule {}
