import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { Repository } from 'typeorm';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  async getMyNotifications(userId: string) {
    const notifications = await this.notificationRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.sender', 'sender')
      .where('notification.userId = :userId', { userId })
      .select([
        'notification.id',
        'notification.type',
        'notification.createdAt',
        'sender.id',
        'sender.avatarUrl',
        'sender.firstName',
        'sender.lastName',
      ])
      .orderBy('notification.createdAt', 'DESC')
      .getMany();

    return notifications;
  }

  async getMyNotificationsCount(userId: string) {
    const notificationsCount = await this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId })
      .andWhere('notification.isRead = false')
      .getCount();

    return notificationsCount;
  }

  async markAllAsRead(userId: string) {
    await this.notificationRepository
      .createQueryBuilder()
      .update(Notification)
      .set({ isRead: true })
      .where('userId = :userId AND isRead = false', { userId })
      .execute();
  }
}
