import { Module } from '@nestjs/common';
import { UsersService } from './user.service';
import { UsersController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { AuthModule } from '../auth/auth.module';
import { JwtService } from '@nestjs/jwt';
import { BlockModule } from '../block/block.module';
import { FriendRequest } from '../friend-request/entities/friend-request.entity';
import { StorageService } from 'src/libs/storage/storage.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, FriendRequest]),
    AuthModule,
    BlockModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, JwtService, StorageService],
})
export class UsersModule {}
