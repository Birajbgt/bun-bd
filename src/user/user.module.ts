import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { DbModule } from '@/db/db.module';
import { User } from '@/user/entities/user.entity';
import { UserResolver } from '@/user/user.resolver';
import { UserService } from '@/user/user.service';

@Module({
    imports: [DbModule, TypeOrmModule.forFeature([User])],
    providers: [UserResolver, UserService],
})
export class UserModule {}
