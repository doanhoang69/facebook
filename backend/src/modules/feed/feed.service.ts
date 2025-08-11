import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from '../post/entities/post.entity';
import { Repository } from 'typeorm';
import { Block } from '../block/entities/block.entity';
import {
  FriendRequest,
  FriendRequestStatus,
} from '../friend-request/entities/friend-request.entity';

@Injectable()
export class FeedService {
  constructor(
    @InjectRepository(Post) private readonly postRepository: Repository<Post>,
    @InjectRepository(Block)
    private readonly blockRepository: Repository<Block>,
    @InjectRepository(FriendRequest)
    private readonly friendRequestRepository: Repository<FriendRequest>,
  ) {}

  async getAllFeeds(userId: string, lastCreatedAt?: string) {
    const [blocks, friendShips] = await Promise.all([
      this.blockRepository.find({
        where: [{ blockedId: userId }, { blockerId: userId }],
      }),
      this.friendRequestRepository.find({
        where: [
          { sender: { id: userId }, status: FriendRequestStatus.ACCEPTED },
          { receiver: { id: userId }, status: FriendRequestStatus.ACCEPTED },
        ],
        relations: ['sender', 'receiver'],
      }),
    ]);

    const blockedIds = blocks.map((block) =>
      block.blockedId === userId ? block.blockerId : block.blockedId,
    );

    const friendIds = friendShips.map((friendShip) =>
      friendShip.sender.id === userId
        ? friendShip.receiver.id
        : friendShip.sender.id,
    );

    const queryBuilder = this.postRepository
      .createQueryBuilder('post')
      .leftJoin('post.author', 'author')
      .leftJoin('post.reactions', 'reaction')
      .where('author.id NOT IN (:...blockedIds)', {
        blockedIds: blockedIds.length
          ? blockedIds
          : ['00000000-0000-0000-0000-000000000000'],
      })
      .select([
        'post.id',
        'post.caption',
        'post.imageUrl',
        'post.privacy',
        'post.createdAt',
        'post.updatedAt',
        'author.id',
        'author.firstName',
        'author.lastName',
        'author.avatarUrl',
      ])
      .addSelect('COUNT(reaction.id)', 'reactionCount')
      .groupBy('post.id')
      .addGroupBy('author.id');

    if (lastCreatedAt) {
      queryBuilder.andWhere('post.createdAt < :lastCreatedAt', {
        lastCreatedAt: new Date(lastCreatedAt),
      });
    }

    queryBuilder
      .orderBy(
        'CASE WHEN author.id IN (:...friendIds) THEN 0 ELSE 1 END',
        'ASC',
      )
      .addOrderBy('post.createdAt', 'DESC')
      .limit(3)
      .setParameter(
        'friendIds',
        friendIds.length > 0
          ? friendIds
          : ['00000000-0000-0000-0000-000000000000'],
      );

    const posts = await queryBuilder.getRawMany();
    const postIds = posts.map((p) => p.post_id);

    const [topReactionsRaw, commentCountsRaw, allReactionsRaw] =
      await Promise.all([
        this.postRepository.query(
          `SELECT post_id, type
         FROM (
           SELECT r."postId" AS post_id, r.type,
                  COUNT(*) AS count,
                  RANK() OVER (PARTITION BY r."postId" ORDER BY COUNT(*) DESC) AS rank
           FROM reaction r
           WHERE r."postId" = ANY($1)
           GROUP BY r."postId", r.type
         ) ranked
         WHERE ranked.rank <= 3`,
          [postIds],
        ),

        this.postRepository.query(
          `SELECT "postId", COUNT(*) AS count
         FROM comment
         WHERE "postId" = ANY($1)
         GROUP BY "postId"`,
          [postIds],
        ),

        this.postRepository.query(
          `SELECT "postId", "userId", type
         FROM reaction
         WHERE "postId" = ANY($1)`,
          [postIds],
        ),
      ]);

    const topReactionsMap: Record<string, string[]> = {};
    for (const row of topReactionsRaw) {
      if (!topReactionsMap[row.post_id]) {
        topReactionsMap[row.post_id] = [];
      }
      topReactionsMap[row.post_id].push(row.type);
    }

    const commentCountMap: Record<string, number> = {};
    for (const row of commentCountsRaw) {
      commentCountMap[row.postId] = parseInt(row.count, 10);
    }

    const reactionsMap: Record<string, { userId: string; type: string }[]> = {};
    for (const row of allReactionsRaw) {
      if (!reactionsMap[row.postId]) {
        reactionsMap[row.postId] = [];
      }
      reactionsMap[row.postId].push({
        userId: row.userId,
        type: row.type,
      });
    }

    return posts.map((post) => ({
      id: post.post_id,
      caption: post.post_caption,
      imageUrl: post.post_imageUrl || null,
      privacy: post.post_privacy,
      createdAt: post.post_createdAt.toISOString(),
      updatedAt: post.post_updatedAt,
      author: {
        id: post.author_id,
        firstName: post.author_firstName,
        lastName: post.author_lastName,
        avatarUrl: post.author_avatarUrl,
      },
      reaction: {
        list: reactionsMap[post.post_id] || [],
        total: parseInt(post.reactionCount, 10),
        top: topReactionsMap[post.post_id] || [],
      },
      commentCount: commentCountMap[post.post_id] || 0,
    }));
  }
}
