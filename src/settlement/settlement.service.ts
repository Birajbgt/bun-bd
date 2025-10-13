import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { UserTokenPayload } from '@/common/utils/token.util';
import { UserRole } from '@/common/enum/user.enum';
import { UserService } from '@/user/user.service';
import { AgentService } from '@/agent/agent.service';
import { SettlementRepository } from '@/settlement/settlement.repository';
import { CreateSettlementTicketInput } from '@/settlement/settlement.schema';

@Injectable()
export class SettlementService {
    private readonly logger = new Logger(SettlementService.name);
    constructor(
        private readonly settlementRepository: SettlementRepository,
        private readonly userService: UserService,
        private readonly agentService: AgentService
    ) {}

    async createTicket(input: CreateSettlementTicketInput, userPayload: UserTokenPayload) {
        this.logger.log(`User ${userPayload.id} creating support ticket with title "${input.title}".`);
        let user;
        if (userPayload.role === UserRole.USER) {
            user = await this.userService.getUserById(userPayload.id);
        } else if (userPayload.role === UserRole.AGENT) {
            user = await this.agentService.getAgentById(userPayload.id);
        } else {
            throw new ForbiddenException('You are not allowed to create support tickets.');
        }

        if (!user) {
            throw new NotFoundException('User not found.');
        }

        return this.settlementRepository.createSettlementTicket(input, user, userPayload.role);
    }
}