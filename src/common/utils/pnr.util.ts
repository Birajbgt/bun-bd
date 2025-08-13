import { Repository } from 'typeorm';
import { PnrEntity } from '@/pnr/pnr.entity';
import { PnrStatus } from '@/common/enum/pnr.enum';

export async function PnrUtil(pnrNumber: string, pnrRepository: Repository<PnrEntity>): Promise<string | null> {
    const pnr = await pnrRepository.findOne({
        where: { pnrNumber },
        select: ['id'],
    });

    return pnr?.id || null;
}

export async function PNRBookingsUtil(
    pnrNumber: string,
    pnrRepository: Repository<PnrEntity>,
    status: PnrStatus
): Promise<PnrEntity> {
    const pnr = await pnrRepository.findOne({ where: { pnrNumber } });

    if (!pnr) {
        throw new Error(`PNR not found for number: ${pnrNumber}`);
    }

    pnr.status = status;
    await pnrRepository.save(pnr);
    return pnr;
}
export function cleanArray<T extends { id?: any; createdAt?: any; updatedAt?: any; pnrId?: any }>(
    arr: T[]
): Omit<T, 'id' | 'createdAt' | 'updatedAt' | 'pnrId'>[] {
    return arr.map(({ id, createdAt, updatedAt, pnrId, ...rest }) => rest);
}
