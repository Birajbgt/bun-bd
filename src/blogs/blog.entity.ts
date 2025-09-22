import { Entity, Column } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity'; // assuming you have a base entity with id, createdAt, updatedAt

@ObjectType()
@Entity('blogs')
export class BlogEntity extends CommonEntity {
    @Field(() => String)
    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Field(() => String)
    @Column({ type: 'text' })
    description: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 100 })
    tag: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 100 })
    category: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 255, name: 'thumbnail_image' })
    thumbnailImage: string;

    @Field(() => String)
    @Column({ type: 'text' })
    blog: string;

    @Field(() => Boolean, { nullable: true })
    @Column({ type: 'boolean', default: false })
    publish?: boolean;
}
