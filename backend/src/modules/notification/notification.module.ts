import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { AuthModule } from '../auth/auth.module';
import { JwtService } from '@nestjs/jwt';
import { NotificationGateway } from './notification.gateway';
import { StorageService } from 'src/libs/storage/storage.service';

@Module({
  imports: [TypeOrmModule.forFeature([Notification]), AuthModule],
  controllers: [NotificationController],
  providers: [
    NotificationService,
    JwtService,
    NotificationGateway,
    StorageService,
  ],
  exports: [NotificationService, NotificationGateway],
})
export class NotificationModule {}
