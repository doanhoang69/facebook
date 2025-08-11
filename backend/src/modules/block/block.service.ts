import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Block } from './entities/block.entity';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { Reaction } from '../post/entities/reaction.entity';
import { Comment } from '../post/entities/comment.entity';
import { FriendRequest } from '../friend-request/entities/friend-request.entity';
import { StorageService } from 'src/libs/storage/storage.service';

@Injectable()
export class BlockService {
  constructor(
    private readonly storageService: StorageService,
    @InjectRepository(Block)
    private readonly blockRepository: Repository<Block>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(FriendRequest)
    private readonly friendRequestRepository: Repository<FriendRequest>,
    @InjectRepository(Reaction)
    private readonly reactionRepository: Repository<Reaction>,
    @InjectRepository(Comment)
    private readonly commentRepository: Repository<Comment>,
  ) {}

  async getAllBlockedUsers(userId: string) {
    const blocks = await this.blockRepository.find({
      where: {
        blockerId: userId,
      },
      relations: ['blocked'],
      order: {
        createdAt: 'DESC',
      },
    });

    return blocks.map((block) => {
      const { id, firstName, lastName, avatarUrl } = block.blocked;
      return {
        id,
        firstName,
        lastName,
        avatarUrl,
      };
    });
  }

  async blockUser(blockerId: string, blockedId: string) {
    if (blockerId === blockedId) {
      throw new BadRequestException('Cannot block yourself');
    }

    const blockedUser = await this.userRepository.findOneBy({
      id: blockedId,
    });

    if (!blockedUser) {
      throw new NotFoundException('User not found!');
    }

    const existingBlock = await this.blockRepository.findOneBy({
      blockerId,
      blockedId,
    });

    if (existingBlock) {
      throw new BadRequestException('User is already blocked');
    }

    const block = this.blockRepository.create({
      blockerId,
      blockedId,
    });

    await Promise.all([
      this.blockRepository.save(block),
      this.friendRequestRepository
        .createQueryBuilder()
        .delete()
        .where(
          '(senderId = :blockerId AND receiverId = :blockedId) OR (senderId = :blockedId AND receiverId = :blockerId)',
          { blockerId, blockedId },
        )
        .execute(),
      this.reactionRepository
        .createQueryBuilder()
        .delete()
        .where(
          '(userId = :blockerId AND postId IN ' +
            '(SELECT id FROM posts WHERE userId = :blockedId)) ' +
            'OR (userId = :blockedId AND postId IN ' +
            '(SELECT id FROM posts WHERE userId = :blockerId))',
          { blockerId, blockedId },
        )
        .execute(),
      this.commentRepository
        .createQueryBuilder()
        .delete()
        .where(
          '(userId = :blockerId AND postId IN ' +
            '(SELECT id FROM posts WHERE userId = :blockedId)) ' +
            'OR (userId = :blockedId AND postId IN ' +
            '(SELECT id FROM posts WHERE userId = :blockerId))',
          { blockerId, blockedId },
        )
        .execute(),
    ]);

    return {
      success: true,
      message: 'Block user successfully!',
    };
  }

  async unblockUser(blockerId: string, blockedId: string) {
    if (blockerId === blockedId) {
      throw new BadRequestException('Cannot unblock yourself');
    }

    const blockedUser = await this.userRepository.findOneBy({
      id: blockedId,
    });

    if (!blockedUser) {
      throw new NotFoundException('User not found!');
    }

    const existingBlock = await this.blockRepository.findOneBy({
      blockerId,
      blockedId,
    });

    if (!existingBlock) {
      throw new BadRequestException('User is not blocked');
    }

    await this.blockRepository.remove(existingBlock);

    return {
      success: true,
      message: 'Unblock user successfully!',
    };
  }

  async isBlockedBetweenUsers(
    user1Id: string,
    user2Id: string,
  ): Promise<boolean> {
    const block = await this.blockRepository.findOne({
      where: [
        { blockerId: user1Id, blockedId: user2Id },
        { blockerId: user2Id, blockedId: user1Id },
      ],
    });

    return !!block;
  }
}
