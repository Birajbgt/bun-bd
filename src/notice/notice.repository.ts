import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Notice } from '@/notice/notice.entity';
import { CreateNoticeRequest, markAsReadNoticeRequest } from '@/notice/notice.schema';
import { AdminEntity } from '@/admin/admin.entity';
import { AdminRole } from '@/common/enum/admin.enum';
import { ENoticeTypes } from '@/common/enum/notice.enum';
import { UserRole } from '@/common/enum/user.enum';
import { UserEntity } from '@/user/user.entity';
import { AgentEntity } from '@/agent/agent.entity';
import { AgencyEntity } from '@/agency/agency.entity';

@Injectable()
export class NoticeRepository {
    constructor(private readonly dataSource: DataSource) {}
    async createNotice(input: CreateNoticeRequest): Promise<Notice> {
        const repo = this.dataSource.getRepository(Notice);
        const notice = repo.create({
            title: input.title,
            message: input.message,
            audience: input.userRole,
            type: input.type,
            agencies: input.agencies,
        });

        await repo.save(notice);
        return notice;
    }
    async markAsReadNotice(input: markAsReadNoticeRequest, userDetails) {
        const repo = this.dataSource.getRepository(Notice);

        const notice = await repo.findOne({
            where: { id: input.id },
        });

        if (!notice) {
            throw new Error('Notice not found');
        }

        const readIdentifier = `${userDetails.role} ${userDetails.id}`;

        if (!notice.readBy) {
            notice.readBy = [];
        }

        if (notice.readBy.includes(readIdentifier)) {
            return {
                success: true,
                message: 'Already marked as read',
                notice,
            };
        }
        notice.readBy.push(readIdentifier);

        await repo.save(notice);

        return {
            success: true,
            message: 'Notice marked as read successfully',
            notice,
        };
    }
    async findAllNoticeForAdmin(limit: number, offset: number, userDetails) {
        const repo = this.dataSource.getRepository(Notice);
        const adminRepo = this.dataSource.getRepository(AdminEntity);
        const admin = await adminRepo.findOne({
            select: ['id', 'role', 'createdAt'],
            where: { id: userDetails.id },
        });
        if (!admin) {
            throw new Error('Notice not found');
        }
        if (admin.role === AdminRole.SUBADMIN) {
            return this.getAllNotice(limit, offset, userDetails);
        }
        const [data, total] = await repo.findAndCount({
            skip: offset,
            take: limit,
            order: { createdAt: 'DESC' },
        });
        const mapped = data.map((notice) => ({
            ...notice,
            readStatus: notice.readBy?.includes(`ADMIN ${userDetails.id}`) || false,
            readBy: undefined,
        }));

        return { data: mapped, count: total };
    }
    async getAllNotice(limit?: number, offset?: number, userDetails?: any) {
        try {
            const noticeRepo = this.dataSource.getRepository(Notice);
            const userRepo = this.dataSource.getRepository(UserEntity);
            const agentRepo = this.dataSource.getRepository(AgentEntity);
            const agencyRepo = this.dataSource.getRepository(AgencyEntity);
            const adminRepo = this.dataSource.getRepository(AdminEntity);

            let user;
            if (userDetails.role === UserRole.USER) {
                user = await userRepo.findOne({
                    select: ['id', 'createdAt'],
                    where: { id: userDetails.id },
                });
            } else if (userDetails.role === UserRole.AGENCY) {
                user = await agencyRepo.findOne({
                    select: ['id', 'createdAt'],
                    where: { id: userDetails.id },
                });
            } else if (userDetails.role === UserRole.AGENT) {
                user = await agentRepo.findOne({
                    select: ['id', 'createdAt', 'agencyId'],
                    where: { id: userDetails.id },
                });
            } else if (userDetails.role === UserRole.ADMIN) {
                user = await adminRepo.findOne({
                    select: ['id', 'createdAt'],
                    where: { id: userDetails.id },
                });
            } else {
                user = { id: userDetails.id, createdAt: null };
            }

            const whereConditions: any[] = [
                { type: ENoticeTypes.ALL },
                { type: ENoticeTypes.ROLE, audience: userDetails.role },
            ];

            if (userDetails.role === UserRole.AGENT) {
                user = await agentRepo.findOne({
                    select: ['id', 'createdAt', 'agencyId'],
                    where: { id: userDetails.id },
                });

                if (user?.agencyId) {
                    whereConditions.push({
                        type: ENoticeTypes.AGENTS_OF_AGENCY,
                        agency: user.agencyId,
                    });
                }
            }

            const qb = noticeRepo
                .createQueryBuilder('notice')
                .where(
                    `(${whereConditions
                        .map(
                            (cond, idx) =>
                                `notice.type = :type${idx} ${
                                    cond.audience ? 'AND :audience = ANY(notice.audience)' : ''
                                } ${cond.agency ? 'AND :agency = ANY(notice.agencies)' : ''}`
                        )
                        .join(' OR ')})`
                )

                .orderBy('notice.createdAt', 'DESC')
                .skip(offset)
                .take(limit);

            whereConditions.forEach((cond, idx) => {
                qb.setParameter(`type${idx}`, cond.type);
                if (cond.audience) qb.setParameter('audience', cond.audience);
                if (cond.agency) qb.setParameter('agency', cond.agency);
            });

            if (userDetails.role !== UserRole.ADMIN && user?.createdAt) {
                qb.andWhere('notice.createdAt >= :createdAt', { createdAt: user.createdAt });
            }

            const [notices, count] = await qb.getManyAndCount();

            const sanitizedNotices = notices.map((notice) => {
                const readIdentifier = `${userDetails.role} ${userDetails.id}`;

                return {
                    ...notice,
                    readStatus: notice.readBy?.includes(readIdentifier) || false,
                    readBy: undefined,
                };
            });
            return { data: sanitizedNotices, count };
        } catch (error) {
            console.error('Notices error:', error);
            throw error;
        }
    }
}
