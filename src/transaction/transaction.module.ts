import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionEntity } from './transaction.entity';
import { TransactionService } from './transaction.service';
import { TransactionRepository } from './transaction.repository';
import { TransactionResolver } from './transaction.resolver';
import { CommonModule } from '@/common/common.module';

@Module({
    imports: [TypeOrmModule.forFeature([TransactionEntity]), CommonModule],
    providers: [TransactionService, TransactionRepository, TransactionResolver],
    exports: [TransactionService, TransactionResolver],
})
export class TransactionModule {}
