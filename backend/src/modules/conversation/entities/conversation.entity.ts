import { User } from 'src/modules/user/entities/user.entity';
import {
  Entity,
  Unique,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
  OneToMany,
  Column,
  CreateDateColumn,
} from 'typeorm';
import { Message } from './message.entity';

@Entity('conversations')
@Unique(['user1', 'user2'])
export class Conversation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user1: User;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user2: User;

  @OneToOne(() => Message, { nullable: true })
  @JoinColumn()
  lastMessage: Message;

  @OneToMany(() => Message, (msg) => msg.conversation)
  messages: Message[];

  @CreateDateColumn()
  createdAt: Date;
}
