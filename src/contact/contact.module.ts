import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { ContactResolver } from '@/contact/contact.resolver';
import { ContactService } from '@/contact/contact.service';
import { ContactRepository } from '@/contact/contact.repository';

@Module({
    imports: [CommonModule],
    providers: [ContactResolver, ContactService, ContactRepository],
    exports: [],
})
export class ContactModule {}
