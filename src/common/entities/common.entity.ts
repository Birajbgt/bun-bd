import { Field, ID } from '@nestjs/graphql';
import { Column, PrimaryGeneratedColumn } from 'typeorm';

export class CommonEntity {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id: string;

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
