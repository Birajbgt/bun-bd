import { Column, Entity } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';

@Entity('pnr_price')
export class PnrPriceEntity extends CommonEntity {
    @Column('char', { name: 'pnr_id', length: 32 })
    pnrId: string;

    @Column('decimal', { name: 'pnr_price' })
    pnrPrice: number;

    @Column('decimal', { name: 'admin_markup_price' })
    adminMarkupPrice?: number;

    @Column('decimal', { name: 'agency_markup_price' })
    agencyMarkupPrice: number;

    @Column('decimal', { name: 'discount' })
    discount: number;

    @Column('decimal', { name: 'booking_price' })
    bookingPrice: number;

    @Column('decimal', { name: 'selling_price', nullable: true })
    sellingPrice: number;

    @Column('varchar', { name: 'currency' })
    currency: string;
}
