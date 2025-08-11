import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@UseGuards(AuthGuard)
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  getUserNotifications(@Req() req: Request) {
    const { sub } = req.user as JwtPayload;
    return this.notificationService.getMyNotifications(sub);
  }

  @Get('/count')
  getUnReadNotiCount(@Req() req: Request) {
    const { sub } = req.user as JwtPayload;
    return this.notificationService.getMyNotificationsCount(sub);
  }
}
