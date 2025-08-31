import { Test, TestingModule } from '@nestjs/testing';
import { NotificationService } from '@/notification/notification.service';
import { NotificationRepository } from '@/notification/notification.repository';
import { PubSub } from 'graphql-subscriptions';
import { UserRole } from '@/common/enum/user.enum';
import { CreateNotificationInput } from '@/notification/notification.schema';
import { BadRequestException } from '@nestjs/common';

const mockNotificationRepository = {
    createNotification: jest.fn(),
    findByUserIdAndType: jest.fn(),
    findByIdAndUser: jest.fn(),
    save: jest.fn(),
};

const mockPubSub = {
    publish: jest.fn(),
};

describe('NotificationService', () => {
    let service: NotificationService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                NotificationService,
                {
                    provide: NotificationRepository,
                    useValue: mockNotificationRepository,
                },
                {
                    provide: PubSub,
                    useValue: mockPubSub,
                },
            ],
        }).compile();

        service = module.get<NotificationService>(NotificationService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('sendNotification', () => {
        it('should create and publish a notification', async () => {
            const input: CreateNotificationInput = {
                title: 'Test',
                body: 'Test Body',
                userId: 'some-uuid',
                userType: UserRole.USER,
            };
            const expectedNotification = { id: '1', ...input, read: false };

            mockNotificationRepository.createNotification.mockResolvedValue(expectedNotification);

            const result = await service.sendNotification(input);

            expect(mockNotificationRepository.createNotification).toHaveBeenCalledWith(input);
            expect(mockPubSub.publish).toHaveBeenCalledWith('notificationAdded', {
                notificationAdded: expectedNotification,
            });
            expect(result).toEqual(expectedNotification);
        });
    });

    describe('getMyNotifications', () => {
        it('should return notifications for a user', async () => {
            const userId = 'user-1';
            const userType = UserRole.USER;
            const limit = 10;
            const offset = 0;
            const expectedResult = { data: [], total: 0 };

            mockNotificationRepository.findByUserIdAndType.mockResolvedValue(expectedResult);

            const result = await service.getMyNotifications(userId, userType, limit, offset);

            expect(mockNotificationRepository.findByUserIdAndType).toHaveBeenCalledWith(
                userId,
                userType,
                limit,
                offset
            );
            expect(result).toEqual(expectedResult);
        });
    });

    describe('readNotification', () => {
        it('should mark a notification as read', async () => {
            const notificationId = 'notif-1';
            const userId = 'user-1';
            const userType = UserRole.USER;
            const notification = { id: notificationId, userId, userType, read: false };

            mockNotificationRepository.findByIdAndUser.mockResolvedValue(notification);
            mockNotificationRepository.save.mockResolvedValue({ ...notification, read: true });

            const result = await service.readNotification(notificationId, userId, userType);

            expect(result.read).toBe(true);
            expect(mockNotificationRepository.save).toHaveBeenCalledWith({ ...notification, read: true });
        });

        it('should throw an error if notification not found', async () => {
            mockNotificationRepository.findByIdAndUser.mockResolvedValue(null);
            await expect(service.readNotification('not-found', 'user-1', UserRole.USER)).rejects.toThrow(
                BadRequestException
            );
        });

        it('should return the notification if already read', async () => {
            const notification = { id: '1', read: true };
            mockNotificationRepository.findByIdAndUser.mockResolvedValue(notification);
            const result = await service.readNotification('1', 'user-1', UserRole.USER);
            expect(result.read).toBe(true);
            expect(mockNotificationRepository.save).not.toHaveBeenCalled();
        });
    });
});
