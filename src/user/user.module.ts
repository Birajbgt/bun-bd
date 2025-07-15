import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { UserEntity } from '@/user/user.entity';
import { UserResolver } from '@/user/user.resolver';
import { UserService } from '@/user/user.service';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [TypeOrmModule.forFeature([UserEntity]), CommonModule],
    providers: [UserResolver, UserService],
    exports: [UserService],
})
export class UserModule {}
