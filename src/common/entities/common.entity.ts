import { Field, ID } from '@nestjs/graphql';
import { BeforeInsert, Column, PrimaryColumn } from 'typeorm';
import { v4 as uuid } from 'uuid';

export class CommonEntity {
    @Field(() => ID)
    @PrimaryColumn({ type: 'char', length: 32 })
    id: string;

    @BeforeInsert()
    generateId() {
        this.id = uuid().replace(/-/g, '');
    }

    @Column({
        type: 'bigint',
        default: () => 'ROUND(EXTRACT(EPOCH FROM NOW()) * 1000)::bigint',
    })
    createdAt: number;

    @Column({
        type: 'bigint',
        default: () => 'ROUND(EXTRACT(EPOCH FROM NOW()) * 1000)::bigint',
    })
    updatedAt: number;
}
