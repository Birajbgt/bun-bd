import { Injectable } from '@nestjs/common';
import { ReversalRepository } from './reversal.repository';
import { LedgerEntryPreview, ReversalResponse } from './reversal.schema';

@Injectable()
export class ReversalService {
    constructor(private readonly reversalRepository: ReversalRepository) {}

    async getLedgerEntry(id: string): Promise<LedgerEntryPreview> {
        const entry = await this.reversalRepository.findLedgerEntryById(id);

        if (!entry) {
            throw new Error(`Ledger entry ${id} not found`);
        }

        return {
            entryId: entry.id,
            amount: Number(entry.amount),
            currency: entry.currency,
            type: entry.type,
            transactionType: entry.transactionType!,
            status: entry.status,
            isReversed: entry.isReversed,
            reversalOfEntryId: entry.reversalOfEntryId ?? null,
        };
    }

    async reverseEntry(ledgerEntryId: string, note: string): Promise<ReversalResponse> {
        const entry = await this.reversalRepository.findLedgerEntryById(ledgerEntryId);

        if (!entry) {
            throw new Error(`Ledger entry ${ledgerEntryId} not found`);
        }

        if (entry.reversalOfEntryId) {
            throw new Error(`Cannot reverse a reversal entry`);
        }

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
