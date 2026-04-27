import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionEntity } from './transaction.entity';
import { TransactionService } from './transaction.service';
import { TransactionRepository } from './transaction.repository';
import { TransactionResolver } from './transaction.resolver';
import { CommonModule } from '@/common/common.module';
import { NotificationModule } from '@/notification/notification.module';
import { AdminModule } from '@/admin/admin.module';
import { StatementService } from '@/statement/statement.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([TransactionEntity]),
        CommonModule,
        forwardRef(() => NotificationModule),
        forwardRef(() => AdminModule),
        StatementService,
    ],
    providers: [TransactionService, TransactionRepository, TransactionResolver],
    exports: [TransactionService, TransactionResolver],
})
export class TransactionModule {}
