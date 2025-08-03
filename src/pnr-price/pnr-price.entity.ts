import { Column, Entity } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity('pnr_price')
export class PnrPriceEntity extends CommonEntity {
    @Column('char', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column('varchar', { name: 'pnr_price', length: 50 })
    pnrPrice: string;

    @Column('varchar', { name: 'admin_markup_price', length: 50 })
    adminMarkupPrice?: string;

    @Column('varchar', { name: 'agency_markup_price', length: 50 })
    agencyMarkupPrice: string;

    @Column('decimal', { name: 'discount' })
    discount: number;

    @Column('decimal', { name: 'booking_price' })
    bookingPrice: number;

    @Column('decimal', { name: 'currency' })
    currency: number;
}
