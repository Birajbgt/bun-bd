import { Module } from '@nestjs/common';
import { StatementResolver } from '@/statement/statement.resolver';
import { StatementRepository } from '@/statement/statement.repository';
import { StatementService } from '@/statement/statement.service';
import { CommonModule } from '@/common/common.module';
import { STATEMENT_PUB_SUB } from './statement.constant';
import { PubSub } from 'graphql-subscriptions';

@Module({
    imports: [CommonModule],
    providers: [
        StatementResolver,
        StatementRepository,
        StatementService,
        { provide: STATEMENT_PUB_SUB, useValue: new PubSub() },
    ],
    exports: [StatementService],
})
export class StatementModule {}
