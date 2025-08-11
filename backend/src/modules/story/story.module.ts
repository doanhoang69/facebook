import { Module } from '@nestjs/common';
import { StoryService } from './story.service';
import { StoryController } from './story.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FriendRequest } from '../friend-request/entities/friend-request.entity';
import { User } from '../user/entities/user.entity';
import { AuthModule } from '../auth/auth.module';
import { JwtService } from '@nestjs/jwt';
import { Story } from './entities/story.entity';
import { StorageService } from 'src/libs/storage/storage.service';

@Module({
  imports: [TypeOrmModule.forFeature([Story, FriendRequest, User]), AuthModule],
  controllers: [StoryController],
  providers: [StoryService, JwtService, StorageService],
})
export class StoryModule {}
