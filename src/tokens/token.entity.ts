import { Column, Entity } from 'typeorm';
import { CommonEntity } from '@/common/entities/common.entity';
import { TokenCodeType } from '@/common/enum/token.enum';

@Entity('auth_codes')
export class TokenEntity extends CommonEntity {
    @Column({ name: 'user_id', type: 'char', length: 32, nullable: false })
    userId: string;

    @Column({ name: 'code', type: 'varchar', length: 6, nullable: false })
    code: string;

    @Column({ name: 'type', type: 'enum', enum: TokenCodeType, nullable: false })
    type: TokenCodeType;

    @Column({ name: 'expires_at', type: 'bigint', nullable: false })
    expiresAt: number;
}
