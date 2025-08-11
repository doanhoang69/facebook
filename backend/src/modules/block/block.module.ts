import { Module } from '@nestjs/common';
import { BlockService } from './block.service';
import { BlockController } from './block.controller';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Block } from './entities/block.entity';
import { User } from '../user/entities/user.entity';
import { Reaction } from '../post/entities/reaction.entity';
import { Comment } from '../post/entities/comment.entity';
import { FriendRequest } from '../friend-request/entities/friend-request.entity';
import { StorageService } from 'src/libs/storage/storage.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Block, User, Reaction, Comment, FriendRequest]),
    AuthModule,
  ],
  controllers: [BlockController],
  providers: [BlockService, JwtService, StorageService],
  exports: [BlockService],
})
export class BlockModule {}
