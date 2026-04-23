import { Repository } from 'typeorm';
import { TransactionEntity } from '@/transaction/transaction.entity';

export async function TransactionUtil(
    transactionId: string,
    TransactionRepository: Repository<TransactionEntity>
): Promise<TransactionEntity | null> {
    const transaction = await TransactionRepository.findOne({
        where: { id: transactionId },
    });

    return transaction || null;
}
