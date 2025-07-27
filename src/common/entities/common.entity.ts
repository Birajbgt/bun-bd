import { Field, ID } from '@nestjs/graphql';
import { BeforeInsert, BeforeUpdate, Column, PrimaryColumn } from 'typeorm';
import { v4 as uuid } from 'uuid';

export abstract class CommonEntity {
    @Field(() => ID)
    @PrimaryColumn({
        name: 'id',
        type: 'char',
        length: 32,
    })
    id: string;

    @Column({
        name: 'created_at',
        type: 'bigint',
    })
    createdAt: number;

    @Column({
        name: 'updated_at',
        type: 'bigint',
    })
    updatedAt: number;

    @BeforeInsert()
    generateIdAndTimestamps() {
        this.id = uuid().replace(/-/g, '');
        const now = Date.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @BeforeUpdate()
    updateTimestamp() {
        this.updatedAt = Date.now();
    }
}
