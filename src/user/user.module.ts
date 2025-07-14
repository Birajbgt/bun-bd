import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { DbModule } from '@/db/db.module';
import { UserEntity } from '@/user/user.entity';
import { UserResolver } from '@/user/user.resolver';
import { UserService } from '@/user/user.service';

@Module({
    imports: [DbModule, TypeOrmModule.forFeature([UserEntity])],
    providers: [UserResolver, UserService],
    exports: [UserService],
})
export class UserModule {}
