import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from '@/user/user.service';
import { UserRepository } from '@/user/user.repository';
import { BcryptUtil } from '@/common/utils/bcrypt.util';
import { UserEntity } from '@/user/user.entity';
import { CreateUserInput } from '@/user/user.schema';
import { UserAccountType } from '@/common/enum/user.enum';

describe('UserService', () => {
    let service: UserService;
    let repository: UserRepository;
    let bcryptUtil: BcryptUtil;

    const createMockUserEntity = (overrides?: Partial<UserEntity>): UserEntity => ({
        id: 'mockId',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        email: 'mock@example.com',
        hashedPassword: 'hashedPassword',
        firstName: 'Mock',
        lastName: 'User',
        accountType: UserAccountType.WEB,
        generateIdAndTimestamps: jest.fn(),
        updateTimestamp: jest.fn(),
        ...overrides,
    });

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UserService,
                {
                    provide: UserRepository,
                    useValue: {
                        createUser: jest.fn(),
                        getAllUsers: jest.fn(),
                        getUserById: jest.fn(),
                        getUserIdAndHashedPasswordByEmail: jest.fn(),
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

        service = module.get<UserService>(UserService);
        repository = module.get<UserRepository>(UserRepository);
        bcryptUtil = module.get<BcryptUtil>(BcryptUtil);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createUser', () => {
        it('should create a user successfully', async () => {
            const input: CreateUserInput = {
                firstName: 'Test',
                lastName: 'User',
                email: 'test@example.com',
                password: 'password',
            };
            const hashedPassword = 'hashedPassword';
            const userId = 'userId123';

            jest.spyOn(bcryptUtil, 'hashPassword').mockResolvedValue(hashedPassword);
            jest.spyOn(repository, 'createUser').mockResolvedValue(createMockUserEntity({ id: userId }));

            const result = await service.createUser(input);

            expect(bcryptUtil.hashPassword).toHaveBeenCalledWith(input.password);
            expect(repository.createUser).toHaveBeenCalledWith(
                expect.objectContaining({
                    email: input.email,
                    firstName: input.firstName,
                    lastName: input.lastName,
                    accountType: UserAccountType.WEB,
                    hashedPassword,
                })
            );
            expect(result).toBe(userId);
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(bcryptUtil, 'hashPassword').mockRejectedValue(new Error('Hashing error'));

            await expect(
                service.createUser({
                    firstName: 'Test',
                    lastName: 'User',
                    email: 'test@example.com',
                    password: 'password',
                })
            ).rejects.toThrow(Error);
        });
    });

    describe('getAllUsers', () => {
        it('should return a list of users and total count', async () => {
            const users: UserEntity[] = [createMockUserEntity({ id: 'user1', email: 'user1@example.com' })];
            const total = 1;

            jest.spyOn(repository, 'getAllUsers').mockResolvedValue([users, total]);

            const result = await service.getAllUsers(10, 0);

            expect(repository.getAllUsers).toHaveBeenCalledWith(10, 0);
            expect(result).toEqual({ users, total });
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(repository, 'getAllUsers').mockRejectedValue(new Error('DB error'));

            await expect(service.getAllUsers(10, 0)).rejects.toThrow(Error);
        });
    });

    describe('getUserById', () => {
        it('should return a user if found', async () => {
            const user: UserEntity = createMockUserEntity({
                id: 'user1',
                email: 'user1@example.com',
            });

            jest.spyOn(repository, 'getUserById').mockResolvedValue(user);

            const result = await service.getUserById('user1');

            expect(repository.getUserById).toHaveBeenCalledWith('user1');
            expect(result).toEqual(user);
        });

        it('should return null if user not found', async () => {
            jest.spyOn(repository, 'getUserById').mockResolvedValue(null);

            const result = await service.getUserById('nonexistent');

            expect(result).toBeNull();
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(repository, 'getUserById').mockRejectedValue(new Error('DB error'));

            await expect(service.getUserById('user1')).rejects.toThrow(Error);
        });
    });

    describe('getUserIdAndHashedPasswordByEmail', () => {
        it('should return user details if found', async () => {
            const userDetails = createMockUserEntity({
                id: 'user1',
                email: 'user1@example.com',
                twoFactorEnabled: false,
            });

            jest.spyOn(repository, 'getUserIdAndHashedPasswordByEmail').mockResolvedValue(userDetails);

            const result = await service.getUserIdAndHashedPasswordByEmail('user1@example.com');

            expect(repository.getUserIdAndHashedPasswordByEmail).toHaveBeenCalledWith('user1@example.com');
            expect(result).toEqual(userDetails);
        });

        it('should return null if user not found', async () => {
            jest.spyOn(repository, 'getUserIdAndHashedPasswordByEmail').mockResolvedValue(null);

            const result = await service.getUserIdAndHashedPasswordByEmail('nonexistent@example.com');

            expect(result).toBeNull();
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(repository, 'getUserIdAndHashedPasswordByEmail').mockRejectedValue(new Error('DB error'));

            await expect(service.getUserIdAndHashedPasswordByEmail('user1@example.com')).rejects.toThrow(Error);
        });
    });

    describe('updateTwoFactorStatus', () => {
        it('should update 2FA status successfully', async () => {
            const userId = 'user123';
            const enable = true;

            jest.spyOn(repository, 'updateTwoFactorStatus').mockResolvedValue(undefined);

            await service.updateTwoFactorStatus(userId, enable);

            expect(repository.updateTwoFactorStatus).toHaveBeenCalledWith(userId, enable);
        });

        it('should throw error on repository error', async () => {
            jest.spyOn(repository, 'updateTwoFactorStatus').mockRejectedValue(new Error('DB error'));

            await expect(service.updateTwoFactorStatus('user123', true)).rejects.toThrow(Error);
        });
    });
});
