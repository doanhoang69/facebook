import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { MailModule } from './libs/mail/mail.module';
import { PostModule } from './modules/post/post.module';
import { FriendRequestModule } from './modules/friend-request/friend-request.module';
import { NotificationModule } from './modules/notification/notification.module';
import { BlockModule } from './modules/block/block.module';
import { FeedModule } from './modules/feed/feed.module';
import { ConversationModule } from './modules/conversation/conversation.module';
import { StorageModule } from './libs/storage/storage.module';
import { StoryModule } from './modules/story/story.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('DB_HOST'),
        port: parseInt(configService.getOrThrow<string>('DB_PORT'), 10),
        username: configService.getOrThrow<string>('DB_USERNAME'),
        password: configService.getOrThrow<string>('DB_PASSWORD'),
        database: configService.getOrThrow<string>('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true,
      }),
    }),
    UsersModule,
    AuthModule,
    MailModule,
    PostModule,
    FriendRequestModule,
    NotificationModule,
    BlockModule,
    FeedModule,
    ConversationModule,
    StorageModule,
    StoryModule,
  ],
})
export class AppModule {}
