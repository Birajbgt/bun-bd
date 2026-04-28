import { Injectable } from '@nestjs/common';
import { ReversalRepository } from './reversal.repository';
import { ReversalResponse } from './reversal.schema';

@Injectable()
export class ReversalService {
    constructor(private readonly reversalRepository: ReversalRepository) {}

    async reverseEntry(ledgerEntryId: string, note: string): Promise<ReversalResponse> {
        const entry = await this.reversalRepository.findLedgerEntryById(ledgerEntryId);

        if (!entry) {
            throw new Error(`Ledger entry ${ledgerEntryId} not found`);
        }

        // Block reversing a reversal entry itself
        if (entry.reversalOfEntryId) {
            throw new Error(`Cannot reverse a reversal entry`);
        }

        // Block double-reversal
        if (entry.isReversed) {
            throw new Error(`Ledger entry ${ledgerEntryId} has already been reversed`);
        }

        const reversalEntry = await this.reversalRepository.reverse(entry, note);

        return {
            message: `Ledger entry ${ledgerEntryId} has been successfully reversed`,
            originalEntryId: ledgerEntryId,
            reversalEntryId: reversalEntry.id,
        };
    }
}
