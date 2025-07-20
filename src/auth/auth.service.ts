import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { LoginInput } from '@/auth/auth.schema';
import { UserService } from '@/user/user.service';
import { AdminService } from '@/admin/admin.service';
import { AgentService } from '@/agent/agent.service';
import { AgencyService } from '@/agency/agency.service';
import { TokenUtil } from '@/common/utils/token.util';
import { UserRole } from '@/common/enum/user.enum';
import { compareSync } from 'bcryptjs';

type TokenResponse = {
    accessToken: string;
    refreshToken: string;
};

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private readonly tokenUtil: TokenUtil,
        private readonly userService: UserService,
        private readonly agencyService: AgencyService,
        private readonly agentService: AgentService,
        private readonly adminService: AdminService
    ) {}

    async login(input: LoginInput): Promise<TokenResponse> {
        const { id, hashedPassword } = await this.getUserIdAndPasswordBasedOnRole(input.email, input.role);
        const isPasswordValid = compareSync(input.password, hashedPassword);
        if (!isPasswordValid) {
            this.logger.error('Invalid login credentials');
            throw new UnauthorizedException('Invalid credentials');
        }

        const accessToken = this.tokenUtil.generateAccessToken({ id, email: input.email, role: input.role });
        const refreshToken = this.tokenUtil.generateRefreshToken({ id, email: input.email, role: input.role });

        return { accessToken, refreshToken };
    }

    private async getUserIdAndPasswordBasedOnRole(
        email: string,
        role: UserRole
    ): Promise<{ id: string; hashedPassword: string }> {
        switch (role) {
            case UserRole.ADMIN: {
                const admin = await this.adminService.getAdminIdAndHashedPasswordByEmail(email);
                if (!admin) {
                    throw new UnauthorizedException('Invalid email');
                }
                return { id: admin.id, hashedPassword: admin.hashedPassword };
            }
            case UserRole.AGENT: {
                const agent = await this.agentService.getAgentIdAndPasswordHashByEmail(email);
                if (!agent) {
                    throw new UnauthorizedException('Invalid agent');
                }
                return { id: agent.id, hashedPassword: agent.hashedPassword };
            }
            case UserRole.AGENCY: {
                const agency = await this.agencyService.getAgencyIdAndHashedPasswordByEmail(email);
                if (!agency) {
                    throw new UnauthorizedException('Invalid agency');
                }
                return { id: agency.id, hashedPassword: agency.hashedPassword };
            }
            case UserRole.USER: {
                const user = await this.userService.getUserIdAndHashedPasswordByEmail(email);
                if (!user) {
                    throw new UnauthorizedException('Invalid user');
                }
                return { id: user.id, hashedPassword: user.hashedPassword };
            }
            default:
                this.logger.error('Invalid login credentials');
                throw new UnauthorizedException('Invalid role');
        }
    }
}
