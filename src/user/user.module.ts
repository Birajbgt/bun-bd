import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { User } from '@/user/user.entity';
import { UserResolver } from '@/user/user.resolver';
import { UserService } from '@/user/user.service';
import { CommonModule } from '@/common/common.module';
import { UserRepository } from '@/user/user.repository';

@Module({
    imports: [TypeOrmModule.forFeature([User]), CommonModule],
    providers: [UserResolver, UserService, UserRepository],
    exports: [UserService],
})
export class UserModule {}
