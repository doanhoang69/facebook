import { Module } from '@nestjs/common';
import { FriendRequestService } from './friend-request.service';
import { FriendRequestController } from './friend-request.controller';
import { UsersModule } from '../user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FriendRequest } from './entities/friend-request.entity';
import { NotificationModule } from '../notification/notification.module';
import { User } from '../user/entities/user.entity';
import { Notification } from '../notification/entities/notification.entity';
import { AuthModule } from '../auth/auth.module';
import { JwtService } from '@nestjs/jwt';
import { BlockModule } from '../block/block.module';
import { NotificationGateway } from '../notification/notification.gateway';
import { StorageService } from 'src/libs/storage/storage.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([FriendRequest, User, Notification]),
    UsersModule,
    NotificationModule,
    AuthModule,
    BlockModule,
  ],
  controllers: [FriendRequestController],
  providers: [
    FriendRequestService,
    JwtService,
    NotificationGateway,
    StorageService,
  ],
})
export class FriendRequestModule {}
