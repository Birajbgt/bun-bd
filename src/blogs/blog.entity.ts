import { Entity, Column } from 'typeorm';
import { ObjectType, Field } from '@nestjs/graphql';
import { CommonEntity } from '@/common/entities/common.entity';
import { BlogCategory } from '@/common/enum/blog.enum';
import { IsString } from 'class-validator';

@ObjectType()
@Entity('blogs')
export class BlogEntity extends CommonEntity {
    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 255, unique: true, name: 'slug_url', nullable: true })
    @IsString()
    slugUrl: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Field(() => String)
    @Column({ type: 'text' })
    description: string;

    @Field(() => String)
    @Column({ type: 'varchar', length: 100 })
    tag: string;

    @Field(() => BlogCategory)
    @Column({ type: 'enum', enum: BlogCategory, default: BlogCategory.BLOGS })
    category: BlogCategory;

    @Field(() => String)
    @Column({ type: 'varchar', length: 1000, name: 'thumbnail_image' })
    thumbnailImage: string;

    @Field(() => String)
    @Column({ type: 'text' })
    blog: string;

    @Field(() => Boolean, { nullable: true })
    @Column({ type: 'boolean', default: false })
    publish?: boolean;
}
