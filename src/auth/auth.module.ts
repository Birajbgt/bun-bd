import { AuthResolver } from '@/auth/auth.resolver';
import { Module } from '@nestjs/common';
import { UserService } from '@/user/user.service';

@Module({
    providers: [AuthResolver, UserService],
})
export class UserModule {}
