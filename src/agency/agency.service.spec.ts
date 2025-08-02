import { Test, TestingModule } from '@nestjs/testing';
import { AgencyService } from '@/agency/agency.service';
import { AgencyRepository } from '@/agency/agency.repository';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { AgencyEntity } from '@/agency/agency.entity';
import { CreateAgencyRequest } from '@/agency/agency.schema';
import { InternalServerErrorException } from '@nestjs/common';

describe('AgencyService', () => {
    let service: AgencyService;
    let repository: AgencyRepository;
    let bcryptUtil: BcryptUtil;

    const createMockAgencyEntity = (overrides?: Partial<AgencyEntity>): AgencyEntity => ({
        id: 'mockId',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        email: 'mock@example.com',
        hashedPassword: 'hashedPassword',
        name: 'Mock Agency',
        licenseNumber: 'LIC123',
        contactPersonName: 'Contact Person',
        contactPersonNumber: '+1234567890',
        generateIdAndTimestamps: jest.fn(),
        updateTimestamp: jest.fn(),
        ...overrides,
    });

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AgencyService,
                {
                    provide: AgencyRepository,
                    useValue: {
                        createAgency: jest.fn(),
                        getAllAgencies: jest.fn(),
                        getAgencyById: jest.fn(),
                        getAgencyIdAndHashedPasswordByEmail: jest.fn(),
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

        service = module.get<AgencyService>(AgencyService);
        repository = module.get<AgencyRepository>(AgencyRepository);
        bcryptUtil = module.get<BcryptUtil>(BcryptUtil);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createAgency', () => {
        it('should create an agency successfully', async () => {
            const input: CreateAgencyRequest = {
                email: 'test@example.com',
                password: 'password',
                phone: '+1234567890',
                contactPersonName: 'Test Contact',
                contactPersonNumber: '+1987654321',
                licenseNumber: 'LIC456',
            };
            const hashedPassword = 'hashedPassword';
            const agencyId = 'agencyId123';

            jest.spyOn(bcryptUtil, 'hashPassword').mockResolvedValue(hashedPassword);
            jest.spyOn(repository, 'createAgency').mockResolvedValue(agencyId);

            const result = await service.createAgency(input);

            expect(bcryptUtil.hashPassword).toHaveBeenCalledWith(input.password);
            expect(repository.createAgency).toHaveBeenCalledWith(expect.any(AgencyEntity));
            expect(result).toBe(agencyId);
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(bcryptUtil, 'hashPassword').mockRejectedValue(new Error('Hashing error'));

            await expect(
                service.createAgency({
                    email: 'test@example.com',
                    password: 'password',
                    phone: '+1234567890',
                    contactPersonName: 'Test Contact',
                    contactPersonNumber: '+1987654321',
                    licenseNumber: 'LIC456',
                })
            ).rejects.toThrow(Error);
        });
    });

    describe('getAllAgencies', () => {
        it('should return a list of agencies and total count', async () => {
            const agencies: AgencyEntity[] = [
                createMockAgencyEntity({ id: 'agency1', name: 'Agency One', email: 'agency1@example.com' }),
            ];
            const total = 1;

            jest.spyOn(repository, 'getAllAgencies').mockResolvedValue([agencies, total]);

            const result = await service.getAllAgencies(10, 0);

            expect(repository.getAllAgencies).toHaveBeenCalledWith(10, 0);
            expect(result).toEqual({ admins: agencies, total });
        });

        it('should throw InternalServerErrorException on error', async () => {
            jest.spyOn(repository, 'getAllAgencies').mockRejectedValue(new Error('DB error'));

            await expect(service.getAllAgencies(10, 0)).rejects.toThrow(InternalServerErrorException);
        });
    });

    describe('getAgencyById', () => {
        it('should return an agency if found', async () => {
            const agency: AgencyEntity = createMockAgencyEntity({
                id: 'agency1',
                name: 'Agency One',
                email: 'agency1@example.com',
            });

            jest.spyOn(repository, 'getAgencyById').mockResolvedValue(agency);

            const result = await service.getAgencyById('agency1');

            expect(repository.getAgencyById).toHaveBeenCalledWith('agency1');
            expect(result).toEqual(agency);
        });

        it('should return null if agency not found', async () => {
            jest.spyOn(repository, 'getAgencyById').mockResolvedValue(null);

            const result = await service.getAgencyById('nonexistent');

            expect(result).toBeNull();
        });

        it('should throw InternalServerErrorException on error', async () => {
            jest.spyOn(repository, 'getAgencyById').mockRejectedValue(new Error('DB error'));

            await expect(service.getAgencyById('agency1')).rejects.toThrow(InternalServerErrorException);
        });
    });

    describe('getAgencyIdAndHashedPasswordByEmail', () => {
        it('should return agency details if found', async () => {
            const agencyDetails = createMockAgencyEntity({
                id: 'agency1',
                email: 'agency1@example.com',
                twoFactorEnabled: false,
            });

            jest.spyOn(repository, 'getAgencyIdAndHashedPasswordByEmail').mockResolvedValue(agencyDetails);

            const result = await service.getAgencyIdAndHashedPasswordByEmail('agency1@example.com');

            expect(repository.getAgencyIdAndHashedPasswordByEmail).toHaveBeenCalledWith('agency1@example.com');
            expect(result).toEqual(agencyDetails);
        });

        it('should return null if agency not found', async () => {
            jest.spyOn(repository, 'getAgencyIdAndHashedPasswordByEmail').mockResolvedValue(null);

            const result = await service.getAgencyIdAndHashedPasswordByEmail('nonexistent@example.com');

            expect(result).toBeNull();
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(repository, 'getAgencyIdAndHashedPasswordByEmail').mockRejectedValue(new Error('DB error'));

            await expect(service.getAgencyIdAndHashedPasswordByEmail('agency1@example.com')).rejects.toThrow(Error);
        });
    });

    describe('updateTwoFactorStatus', () => {
        it('should update 2FA status successfully', async () => {
            const agencyId = 'agency123';
            const enable = true;

            jest.spyOn(repository, 'updateTwoFactorStatus').mockResolvedValue(undefined);

            await service.updateTwoFactorStatus(agencyId, enable);

            expect(repository.updateTwoFactorStatus).toHaveBeenCalledWith(agencyId, enable);
        });

        it('should throw InternalServerErrorException on error', async () => {
            jest.spyOn(repository, 'updateTwoFactorStatus').mockRejectedValue(new Error('DB error'));

            await expect(service.updateTwoFactorStatus('agency123', true)).rejects.toThrow(
                InternalServerErrorException
            );
        });
    });
});
