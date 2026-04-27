import { Module } from '@nestjs/common';
import { StatementResolver } from '@/statement/statement.resolver';
import { StatementRepository } from '@/statement/statement.repository';
import { StatementService } from '@/statement/statement.service';

@Module({
    imports: [],
    providers: [StatementResolver, StatementRepository, StatementService],
    exports: [StatementService],
})
export class StatementModule {}
