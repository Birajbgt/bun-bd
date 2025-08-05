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

export async function PNRBookingsUtil(pnrNumber: string, pnrRepository: Repository<PnrEntity>): Promise<PnrEntity> {
    const pnr = await pnrRepository.findOne({ where: { pnrNumber } });

    if (!pnr) {
        throw new Error(`PNR not found for number: ${pnrNumber}`);
    }

    pnr.status = PnrStatus.BOOKED;
    await pnrRepository.save(pnr);

    await pnrRepository.query(`UPDATE pnr_bookings SET status = 'BOOKING' WHERE pnr_id = $1`, [pnr.id]);

    return pnr;
}
