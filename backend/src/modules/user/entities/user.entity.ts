import { Block } from 'src/modules/block/entities/block.entity';
import { Conversation } from 'src/modules/conversation/entities/conversation.entity';
import { Message } from 'src/modules/conversation/entities/message.entity';
import { FriendRequest } from 'src/modules/friend-request/entities/friend-request.entity';
import { Notification } from 'src/modules/notification/entities/notification.entity';
import { Comment } from 'src/modules/post/entities/comment.entity';
import { Post } from 'src/modules/post/entities/post.entity';
import { Story } from 'src/modules/story/entities/story.entity';
import {
  Column,
  Entity,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  nickname?: string;

  @Column({ nullable: true })
  avatarUrl?: string;

  @Column({ nullable: true })
  coverUrl?: string;

  @Column({
    type: 'enum',
    enum: Gender,
  })
  gender: Gender;

  @Column({ type: 'date' })
  dateOfBirth: Date;

  @Column({ nullable: true })
  bio?: string;

  @Column({ nullable: true })
  hometown?: string;

  @Column({ nullable: true })
  currentCity?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ nullable: true })
  relationship?: string;

  @Column({ nullable: true })
  work?: string;

  @Column({ nullable: true })
  education?: string;

  @Column({ nullable: true })
  website?: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  password: string;

  @OneToMany(() => Post, (post) => post.author)
  posts: Post[];

  @OneToMany(() => Comment, (comment) => comment.user)
  comments: Comment[];

  @OneToOne(() => Story, (story) => story.author)
  story: Story;

  @OneToMany(() => FriendRequest, (request) => request.sender)
  sentFriendRequests: FriendRequest[];

  @OneToMany(() => FriendRequest, (request) => request.receiver)
  receivedFriendRequests: FriendRequest[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  @OneToMany(() => Notification, (notification) => notification.sender)
  sentNotifications: Notification[];

  @OneToMany(() => Block, (block) => block.blocker)
  blocksMade: Block[];

  @OneToMany(() => Block, (block) => block.blocked)
  blocksReceived: Block[];

  @OneToMany(() => Message, (message) => message.sender)
  sentMessages: Message[];

  @OneToMany(() => Conversation, (conv) => conv.user1)
  conversationsAsUser1: Conversation[];

  @OneToMany(() => Conversation, (conv) => conv.user2)
  conversationsAsUser2: Conversation[];

  @ManyToMany(() => Story, (story) => story.viewers)
  viewedStories: Story[];
}
