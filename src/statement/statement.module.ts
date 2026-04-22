import { Module } from '@nestjs/common';
import { StatementResolver } from '@/statement/statement.resolver';

@Module({
    imports: [],
    providers: [StatementResolver],
    exports: [],
})
export class StatementModule {}
