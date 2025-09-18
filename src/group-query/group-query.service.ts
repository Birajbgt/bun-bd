import { Injectable, Logger } from '@nestjs/common';
import { GroupQueryInput } from '@/group-query/group-query.schema';
import { GroupQueryRepository } from '@/group-query/group-query.repository';

@Injectable()
export class GroupQueryService {
    private logger = new Logger(GroupQueryService.name);

    constructor(private readonly repo: GroupQueryRepository) {}

    createGroupQuery(input: GroupQueryInput, user: any): any {
        try {
            return this.repo.createGroupQuery(input, user);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    getGroupQuery(input: string): any {
        try {
            return this.repo.getTripDestinationsByGroupId(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    getAllGroupsQuery(user: any): any {
        if (user.role === 'ADMIN') {
            return this.repo.getAllGroupQueries();
        }
        if (user.role === 'AGENCY') {
            return this.repo.getGroupQueriesByAgency(user.id);
        } else {
            return this.repo.getGroupQueryByUserId(user.id);
        }
    }
}
