import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from '@/admin/admin.service';
import { AdminRepository } from '@/admin/admin.repository';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { AdminEntity } from '@/admin/admin.entity';
import { CreateSubAdminRequest } from '@/admin/admin.schema';
import { AdminRole } from '@/common/enum/admin.enum';
import { InternalServerErrorException } from '@nestjs/common';
import { UserGender } from '@/common/enum/user.enum';

describe('AdminService', () => {
    let service: AdminService;
    let repository: AdminRepository;
    let bcryptUtil: BcryptUtil;

    const createMockAdminEntity = (overrides?: Partial<AdminEntity>): AdminEntity => ({
        id: 'mockId',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        email: 'mock@example.com',
        hashedPassword: 'hashedPassword',
        name: 'Mock Admin',
        role: AdminRole.SUBADMIN,
        generateIdAndTimestamps: jest.fn(),
        updateTimestamp: jest.fn(),
        ...overrides,
    });

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AdminService,
                {
                    provide: AdminRepository,
                    useValue: {
                        createSubAdmin: jest.fn(),
                        getAllSubAdmins: jest.fn(),
                        getSubAdminById: jest.fn(),
                        getAdminIdAndHashedPasswordByEmail: jest.fn(),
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

        service = module.get<AdminService>(AdminService);
        repository = module.get<AdminRepository>(AdminRepository);
        bcryptUtil = module.get<BcryptUtil>(BcryptUtil);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createSubAdmin', () => {
        it('should create a sub-admin successfully', async () => {
            const input: CreateSubAdminRequest = {
                name: 'Test Admin',
                email: 'test@example.com',
                password: 'password',
                phone: '+1234567890',
                gender: UserGender.MALE, // Use enum
                dateOfBirth: 1234567890,
                nationality: 'US',
            };
            const hashedPassword = 'hashedPassword';
            const adminId = 'adminId123';

            jest.spyOn(bcryptUtil, 'hashPassword').mockResolvedValue(hashedPassword);
            jest.spyOn(repository, 'createSubAdmin').mockResolvedValue(adminId);

            const result = await service.createSubAdmin(input);

            expect(bcryptUtil.hashPassword).toHaveBeenCalledWith(input.password);
            expect(repository.createSubAdmin).toHaveBeenCalledWith(expect.any(AdminEntity));
            expect(result).toBe(adminId);
        });

        it('should throw InternalServerErrorException on error', async () => {
            jest.spyOn(bcryptUtil, 'hashPassword').mockRejectedValue(new Error('Hashing error'));

            await expect(
                service.createSubAdmin({
                    name: 'Test Admin',
                    email: 'test@example.com',
                    password: 'password',
                    phone: '+1234567890',
                    gender: UserGender.MALE,
                    dateOfBirth: 1234567890,
                    nationality: 'US',
                })
            ).rejects.toThrow(InternalServerErrorException);
        });
    });

    describe('getAllSubAdmins', () => {
        it('should return a list of sub-admins and total count', async () => {
            const admins: AdminEntity[] = [
                createMockAdminEntity({ id: 'admin1', name: 'Admin One', email: 'admin1@example.com' }),
            ];
            const total = 1;

            jest.spyOn(repository, 'getAllSubAdmins').mockResolvedValue([admins, total]);

            const result = await service.getAllSubAdmins(10, 0);

            expect(repository.getAllSubAdmins).toHaveBeenCalledWith(10, 0);
            expect(result).toEqual({ admins, total });
        });

        it('should throw InternalServerErrorException on error', async () => {
            jest.spyOn(repository, 'getAllSubAdmins').mockRejectedValue(new Error('DB error'));

            await expect(service.getAllSubAdmins(10, 0)).rejects.toThrow(InternalServerErrorException);
        });
    });

    describe('getSubAdminById', () => {
        it('should return a sub-admin if found', async () => {
            const admin: AdminEntity = createMockAdminEntity({
                id: 'admin1',
                name: 'Admin One',
                email: 'admin1@example.com',
            });

            jest.spyOn(repository, 'getSubAdminById').mockResolvedValue(admin);

            const result = await service.getSubAdminById('admin1');

            expect(repository.getSubAdminById).toHaveBeenCalledWith('admin1');
            expect(result).toEqual(admin);
        });

        it('should return null if sub-admin not found', async () => {
            jest.spyOn(repository, 'getSubAdminById').mockResolvedValue(null);

            const result = await service.getSubAdminById('nonexistent');

            expect(result).toBeNull();
        });

        it('should throw InternalServerErrorException on error', async () => {
            jest.spyOn(repository, 'getSubAdminById').mockRejectedValue(new Error('DB error'));

            await expect(service.getSubAdminById('admin1')).rejects.toThrow(InternalServerErrorException);
        });
    });

    describe('getAdminIdAndHashedPasswordByEmail', () => {
        it('should return admin details if found', async () => {
            const adminDetails = createMockAdminEntity({
                id: 'admin1',
                email: 'admin1@example.com',
                twoFactorEnabled: false,
            });

            jest.spyOn(repository, 'getAdminIdAndHashedPasswordByEmail').mockResolvedValue(adminDetails);

            const result = await service.getAdminIdAndHashedPasswordByEmail('admin1@example.com');

            expect(repository.getAdminIdAndHashedPasswordByEmail).toHaveBeenCalledWith('admin1@example.com');
            expect(result).toEqual(adminDetails);
        });

        it('should return null if admin not found', async () => {
            jest.spyOn(repository, 'getAdminIdAndHashedPasswordByEmail').mockResolvedValue(null);

            const result = await service.getAdminIdAndHashedPasswordByEmail('nonexistent@example.com');

            expect(result).toBeNull();
        });

        it('should throw InternalServerErrorException on error', async () => {
            jest.spyOn(repository, 'getAdminIdAndHashedPasswordByEmail').mockRejectedValue(new Error('DB error'));

            await expect(service.getAdminIdAndHashedPasswordByEmail('admin1@example.com')).rejects.toThrow(
                InternalServerErrorException
            );
        });
    });

    describe('updateTwoFactorStatus', () => {
        it('should update 2FA status successfully', async () => {
            const adminId = 'admin123';
            const enable = true;

            jest.spyOn(repository, 'updateTwoFactorStatus').mockResolvedValue(undefined);

            await service.updateTwoFactorStatus(adminId, enable);

            expect(repository.updateTwoFactorStatus).toHaveBeenCalledWith(adminId, enable);
        });

        it('should throw InternalServerErrorException on error', async () => {
            jest.spyOn(repository, 'updateTwoFactorStatus').mockRejectedValue(new Error('DB error'));

            await expect(service.updateTwoFactorStatus('admin123', true)).rejects.toThrow(InternalServerErrorException);
        });
    });
});
