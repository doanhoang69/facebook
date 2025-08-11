import { User } from 'src/modules/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('stories')
export class Story {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  image: string;

  @OneToOne(() => User, (user) => user.story)
  @JoinColumn()
  author: User;

  @ManyToMany(() => User, (user) => user.viewedStories)
  @JoinTable()
  viewers: User[];

  @CreateDateColumn()
  createdAt: Date;
}
