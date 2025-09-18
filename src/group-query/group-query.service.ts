import { Injectable, Logger } from '@nestjs/common';
import { GroupQueryInput, GroupQueryListOutput } from '@/group-query/group-query.schema';
import { GroupQueryRepository } from '@/group-query/group-query.repository';
import { GroupQuery } from '@/group-query/group-query.entity';

@Injectable()
export class GroupQueryService {
    private logger = new Logger(GroupQueryService.name);

    constructor(private readonly repo: GroupQueryRepository) {}

    createGroupQuery(input: GroupQueryInput, user: any): any {
        try {
            const res = this.repo.createGroupQuery(input, user);
            return {
                success: true,
                message: 'Group query created successfully.',
                data: res,
            };
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }

    getGroupQuery(input: string): Promise<GroupQuery | null> {
        try {
            return this.repo.getTripDestinationsByGroupId(input);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }
    }
    getAllGroupsQuery(user: any, limit: number, offset: number): Promise<GroupQueryListOutput> {
        if (user.role === 'ADMIN') {
            return this.repo.getAllGroupQueries(limit, offset);
        }
        if (user.role === 'AGENCY') {
            return this.repo.getGroupQueriesByAgency(user.id, limit, offset);
        } else {
            return this.repo.getGroupQueryByUserId(user.id, limit, offset);
        }
    }
}
