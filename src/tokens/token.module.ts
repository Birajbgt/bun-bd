import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenEntity } from '@/tokens/token.entity';
import { TokenRepository } from '@/tokens/token.repository';
import { TokenService } from '@/tokens/token.service';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [TypeOrmModule.forFeature([TokenEntity]), CommonModule],
    providers: [TokenRepository, TokenService],
    exports: [TokenService],
})
export class TokenModule {}
