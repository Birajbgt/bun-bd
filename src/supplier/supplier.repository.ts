import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { SupplierEntity } from './supplier.entity';

@Injectable()
export class SupplierRepository extends Repository<SupplierEntity> {
    constructor(private dataSource: DataSource) {
        super(SupplierEntity, dataSource.createEntityManager());
    }
}
