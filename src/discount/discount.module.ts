import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { DiscountResolver } from '@/discount/discount.resolver';
import { DiscountService } from '@/discount/discount.service';
import { DiscountRepository } from '@/discount/discount.repository';

@Module({
    imports: [CommonModule],
    providers: [DiscountResolver, DiscountService, DiscountRepository],
    exports: [DiscountResolver, DiscountService, DiscountRepository],
})
export class DiscountModule {}
