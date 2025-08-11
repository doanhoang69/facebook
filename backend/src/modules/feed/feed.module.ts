import { Module } from '@nestjs/common';
import { FeedService } from './feed.service';
import { FeedController } from './feed.controller';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Post } from '../post/entities/post.entity';
import { Block } from '../block/entities/block.entity';
import { FriendRequest } from '../friend-request/entities/friend-request.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Post, Block, FriendRequest]), AuthModule],
  controllers: [FeedController],
  providers: [FeedService, JwtService],
})
export class FeedModule {}
