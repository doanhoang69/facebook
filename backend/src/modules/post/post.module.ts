import { Module } from '@nestjs/common';
import { PostService } from './post.service';
import { PostController } from './post.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { JwtService } from '@nestjs/jwt';
import { Reaction } from './entities/reaction.entity';
import { AuthModule } from '../auth/auth.module';
import { BlockModule } from '../block/block.module';
import { Comment } from './entities/comment.entity';
import { StorageService } from 'src/libs/storage/storage.service';
import { User } from '../user/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Post, Reaction, Comment, User]),
    AuthModule,
    BlockModule,
  ],
  controllers: [PostController],
  providers: [PostService, JwtService, StorageService],
})
export class PostModule {}
