import { Test, TestingModule } from '@nestjs/testing';
import { AgentService } from '@/agent/agent.service';
import { AgentRepository } from '@/agent/agent.repository';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { AgentEntity } from '@/agent/agent.entity';
import { CreateAgentRequest } from '@/agent/agent.schema';
import { InternalServerErrorException } from '@nestjs/common';

describe('AgentService', () => {
    let service: AgentService;
    let repository: AgentRepository;
    let bcryptUtil: BcryptUtil;

    const createMockAgentEntity = (overrides?: Partial<AgentEntity>): AgentEntity => ({
        id: 'mockId',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        email: 'mock@example.com',
        hashedPassword: 'hashedPassword',
        name: 'Mock Agent',
        generateIdAndTimestamps: jest.fn(),
        updateTimestamp: jest.fn(),
        ...overrides,
    });

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AgentService,
                {
                    provide: AgentRepository,
                    useValue: {
                        createAgent: jest.fn(),
                        getAllAgents: jest.fn(),
                        getAgentById: jest.fn(),
                        getAgentIdAndPasswordHashByEmail: jest.fn(),
                        updateTwoFactorStatus: jest.fn(),
                    },
                },
                {
                    provide: BcryptUtil,
                    useValue: {
                        hashPassword: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<AgentService>(AgentService);
        repository = module.get<AgentRepository>(AgentRepository);
        bcryptUtil = module.get<BcryptUtil>(BcryptUtil);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createAgent', () => {
        it('should create an agent successfully', async () => {
            const input: CreateAgentRequest = {
                email: 'test@example.com',
                password: 'password',
                phone: '+1234567890',
                dateOfBirth: 1234567890,
                nationality: 'US',
                address: '123 Agent St',
            };
            const hashedPassword = 'hashedPassword';
            const agentId = 'agentId123';

            jest.spyOn(bcryptUtil, 'hashPassword').mockResolvedValue(hashedPassword);
            jest.spyOn(repository, 'createAgent').mockResolvedValue(agentId);

            const result = await service.createAgent(input);

            expect(bcryptUtil.hashPassword).toHaveBeenCalledWith(input.password);
            expect(repository.createAgent).toHaveBeenCalledWith(expect.any(AgentEntity));
            expect(result).toBe(agentId);
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(bcryptUtil, 'hashPassword').mockRejectedValue(new Error('Hashing error'));

            await expect(
                service.createAgent({
                    email: 'test@example.com',
                    password: 'password',
                    phone: '+1234567890',
                    dateOfBirth: 1234567890,
                    nationality: 'US',
                    address: '123 Agent St',
                })
            ).rejects.toThrow(Error);
        });
    });

    describe('getAllAgents', () => {
        it('should return a list of agents and total count', async () => {
            const agents: AgentEntity[] = [
                createMockAgentEntity({ id: 'agent1', name: 'Agent One', email: 'agent1@example.com' }),
            ];
            const total = 1;

            jest.spyOn(repository, 'getAllAgents').mockResolvedValue([agents, total]);

            const result = await service.getAllAgents(10, 0);

            expect(repository.getAllAgents).toHaveBeenCalledWith(10, 0);
            expect(result).toEqual({ agents, total });
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(repository, 'getAllAgents').mockRejectedValue(new Error('DB error'));

            await expect(service.getAllAgents(10, 0)).rejects.toThrow(Error);
        });
    });

    describe('getAgentById', () => {
        it('should return an agent if found', async () => {
            const agent: AgentEntity = createMockAgentEntity({
                id: 'agent1',
                name: 'Agent One',
                email: 'agent1@example.com',
            });

            jest.spyOn(repository, 'getAgentById').mockResolvedValue(agent);

            const result = await service.getAgentById('agent1');

            expect(repository.getAgentById).toHaveBeenCalledWith('agent1');
            expect(result).toEqual(agent);
        });

        it('should return null if agent not found', async () => {
            jest.spyOn(repository, 'getAgentById').mockResolvedValue(null);

            const result = await service.getAgentById('nonexistent');

            expect(result).toBeNull();
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(repository, 'getAgentById').mockRejectedValue(new Error('DB error'));

            await expect(service.getAgentById('agent1')).rejects.toThrow(Error);
        });
    });

    describe('getAgentIdAndPasswordHashByEmail', () => {
        it('should return agent details if found', async () => {
            const agentDetails = createMockAgentEntity({
                id: 'agent1',
                email: 'agent1@example.com',
                twoFactorEnabled: false,
            });

            jest.spyOn(repository, 'getAgentIdAndPasswordHashByEmail').mockResolvedValue(agentDetails);

            const result = await service.getAgentIdAndPasswordHashByEmail('agent1@example.com');

            expect(repository.getAgentIdAndPasswordHashByEmail).toHaveBeenCalledWith('agent1@example.com');
            expect(result).toEqual(agentDetails);
        });

        it('should return null if agent not found', async () => {
            jest.spyOn(repository, 'getAgentIdAndPasswordHashByEmail').mockResolvedValue(null);

            const result = await service.getAgentIdAndPasswordHashByEmail('nonexistent@example.com');

            expect(result).toBeNull();
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(repository, 'getAgentIdAndPasswordHashByEmail').mockRejectedValue(new Error('DB error'));

            await expect(service.getAgentIdAndPasswordHashByEmail('agent1@example.com')).rejects.toThrow(Error);
        });
    });

    describe('updateTwoFactorStatus', () => {
        it('should update 2FA status successfully', async () => {
            const agentId = 'agent123';
            const enable = true;

            jest.spyOn(repository, 'updateTwoFactorStatus').mockResolvedValue(undefined);

            await service.updateTwoFactorStatus(agentId, enable);

            expect(repository.updateTwoFactorStatus).toHaveBeenCalledWith(agentId, enable);
        });

        it('should throw InternalServerErrorException on error', async () => {
            jest.spyOn(repository, 'updateTwoFactorStatus').mockRejectedValue(new Error('DB error'));

            await expect(service.updateTwoFactorStatus('agent123', true)).rejects.toThrow(InternalServerErrorException);
        });
    });
});
