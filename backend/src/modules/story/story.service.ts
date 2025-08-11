import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Story } from './entities/story.entity';
import { In, Repository } from 'typeorm';
import { FriendRequest } from '../friend-request/entities/friend-request.entity';
import { User } from '../user/entities/user.entity';
import { StorageService } from 'src/libs/storage/storage.service';
import { v4 as uuid } from 'uuid';
import * as sharp from 'sharp';

@Injectable()
export class StoryService {
  constructor(
    private readonly storageService: StorageService,
    @InjectRepository(Story)
    private readonly storyRepository: Repository<Story>,
    @InjectRepository(FriendRequest)
    private readonly friendRequestRepository: Repository<FriendRequest>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async viewStory(userId: string, storyId: string) {
    const story = await this.storyRepository.findOne({
      where: { id: storyId },
      relations: ['viewers'],
    });

    if (!story) {
      throw new NotFoundException('Story not found');
    }

    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const hasViewed = story.viewers.some((viewer) => viewer.id === userId);

    if (!hasViewed) {
      story.viewers.push(user);
      await this.storyRepository.save(story);
    }

    return { message: 'Story viewed' };
  }

  async getAllStories(userId: string) {
    const user = await this.userRepository.findOneBy({
      id: userId,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.story) {
      throw new BadRequestException('Story has already been created!');
    }

    const friendships = await this.friendRequestRepository.find({
      where: [{ sender: { id: userId } }, { receiver: { id: userId } }],
      relations: ['sender', 'receiver'],
    });

    const friendIds = friendships.map((friendship) =>
      friendship.sender.id === userId
        ? friendship.receiver.id
        : friendship.sender.id,
    );

    const ids = [userId, ...friendIds];

    const stories = await this.storyRepository
      .createQueryBuilder('story')
      .leftJoinAndSelect('story.author', 'author')
      .where('author.id IN (:...ids)', { ids })
      .getMany();

    return stories;
  }

  async createStory(userId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is missing!');
    }

    const user = await this.userRepository.findOneBy({
      id: userId,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const fileName = `story/${uuid()}.webp`;

    const processedImage = await sharp(file.buffer).webp().toBuffer();

    await this.storageService.upload(processedImage, fileName);

    const imageUrl = this.storageService.getPublicUrl(fileName);

    const story = this.storyRepository.create({
      author: { id: userId },
      image: imageUrl,
    });

    await this.storyRepository.save(story);

    return {
      message: 'Create story successfully!',
    };
  }

  async getViewers(userId: string, storyId: string) {
    const story = await this.storyRepository.findOne({
      where: { id: storyId },
      relations: ['author'],
    });

    if (!story) {
      throw new NotFoundException('Story not found');
    }

    if (story.author.id !== userId) {
      throw new ForbiddenException('You are not the owner of this story');
    }

    const storyWithViewers = await this.storyRepository
      .createQueryBuilder('story')
      .leftJoinAndSelect('story.viewers', 'viewers')
      .select([
        'story.id',
        'viewers.id',
        'viewers.avatarUrl',
        'viewers.firstName',
        'viewers.lastName',
      ])
      .where('story.id = :storyId', { storyId })
      .getOne();

    return storyWithViewers?.viewers || [];
  }
}
