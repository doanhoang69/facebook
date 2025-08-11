import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { Repository } from 'typeorm';
import { CreatePostDto } from './dtos/create-post.dto';
import { UpdatePostDto } from './dtos/update-post.dto';
import { Reaction } from './entities/reaction.entity';
import { ReactPostDto } from './dtos/react-post.dto';
import { CommentPostDto } from './dtos/comment-post.dto';
import { Comment } from './entities/comment.entity';
import { StorageService } from 'src/libs/storage/storage.service';
import { v4 as uuid } from 'uuid';
import * as sharp from 'sharp';
import { User } from '../user/entities/user.entity';

@Injectable()
export class PostService {
  constructor(
    private readonly storageService: StorageService,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Post) private readonly postRepository: Repository<Post>,
    @InjectRepository(Reaction)
    private readonly reactionRepository: Repository<Reaction>,
    @InjectRepository(Comment)
    private readonly commentRepository: Repository<Comment>,
  ) {}

  async createPost(
    createPostDto: CreatePostDto,
    file: Express.Multer.File,
    userId: string,
  ) {
    const { caption } = createPostDto;

    if (!caption && !file) {
      throw new BadRequestException(
        'Cannot create post without caption and image',
      );
    }

    let postImageUrl: string | undefined = undefined;

    if (file) {
      const fileName = `posts/${uuid()}.webp`;

      const processedImage = await sharp(file.buffer).webp().toBuffer();

      await this.storageService.upload(processedImage, fileName);

      postImageUrl = this.storageService.getPublicUrl(fileName);
    }

    const newPost = this.postRepository.create({
      caption,
      imageUrl: postImageUrl,
      author: { id: userId },
    });

    await this.postRepository.save(newPost);

    return newPost;
  }

  async getAllPostsByUserId(userId: string) {
    const posts = await this.postRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .leftJoin('post.reactions', 'reaction')
      .where('author.id = :userId', { userId })
      .select([
        'post.id',
        'post.caption',
        'post.privacy',
        'post.createdAt',
        'author.firstName',
        'author.lastName',
        'author.avatarUrl',
      ])
      .addSelect('COUNT(reaction.id)', 'reactionCount')
      .groupBy('post.id')
      .addGroupBy('author.id')
      .getRawMany();

    const postIds = posts.map((post) => post.post_id);

    // 2. Dùng Promise.all để lấy topReactions và commentCount song song
    const [topReactionsRaw, commentCountsRaw] = await Promise.all([
      this.postRepository.query(
        `SELECT post_id, type
        FROM (
          SELECT
            r."postId" AS post_id,
            r.type,
            COUNT(*) AS count,
            RANK() OVER (PARTITION BY r."postId" ORDER BY COUNT(*) DESC) AS rank
          FROM reaction r
          WHERE r."postId" = ANY($1)
          GROUP BY r."postId", r.type
        ) AS ranked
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
    ]);

    // 3. Map hoá dữ liệu reaction
    const topReactionsMap: Record<string, string[]> = {};
    for (const row of topReactionsRaw) {
      if (!topReactionsMap[row.post_id]) {
        topReactionsMap[row.post_id] = [];
      }
      topReactionsMap[row.post_id].push(row.type);
    }

    // 4. Map hoá dữ liệu comment
    const commentCountMap: Record<string, number> = {};
    for (const row of commentCountsRaw) {
      commentCountMap[row.postId] = parseInt(row.count, 10);
    }

    // 5. Trả kết quả
    return posts.map((post) => ({
      id: post.post_id,
      caption: post.post_caption,
      image: post.post_image,
      privacy: post.post_privacy,
      createdAt: post.post_createdAt,
      author: {
        firstName: post.author_firstName,
        lastName: post.author_lastName,
        avatarUrl: post.author_avatarUrl,
      },
      reaction: {
        totalCount: parseInt(post.reactionCount, 10),
        topReactions: topReactionsMap[post.post_id] || [],
      },
      comment: {
        totalCount: commentCountMap[post.post_id] || 0,
      },
    }));
  }

  async updatePost(
    userId: string,
    postId: string,
    file: Express.Multer.File,
    updatePostDto: UpdatePostDto,
  ) {
    const post = await this.postRepository.findOne({
      where: { id: postId },
      relations: ['author'],
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.author.id !== userId) {
      throw new ForbiddenException('You are not allowed to update this post');
    }

    const { caption } = updatePostDto;

    if (caption !== undefined) {
      post.caption = caption;
    }

    if (file) {
      if (post.imageUrl) {
        const oldKey = this.storageService.getKeyFromUrl(post.imageUrl);
        await this.storageService.delete(oldKey);
      }

      const fileName = `posts/${uuid()}.webp`;
      const processedImage = await sharp(file.buffer).webp().toBuffer();
      await this.storageService.upload(processedImage, fileName);

      post.imageUrl = this.storageService.getPublicUrl(fileName);
    } else if (!file && post.imageUrl) {
      const oldKey = this.storageService.getKeyFromUrl(post.imageUrl);
      await this.storageService.delete(oldKey);
      post.imageUrl = null;
    }

    await this.postRepository.save(post);

    return {
      message: 'Update post successfully!',
    };
  }

  async deletePost(postId: string) {
    const post = await this.postRepository.findOneBy({
      id: postId,
    });

    if (!post) {
      throw new NotFoundException('Post not found!');
    }

    await this.postRepository.remove(post);

    return {
      message: 'Delete post successfully!',
    };
  }

  //----------------------------------------------------------------------//

  async reactPost(userId: string, postId: string, reactPostDto: ReactPostDto) {
    const { reactionType } = reactPostDto;

    const post = await this.postRepository.findOneBy({ id: postId });
    if (!post) throw new NotFoundException('Post not found!');

    const existingReaction = await this.reactionRepository.findOneBy({
      post: { id: postId },
      user: { id: userId },
    });

    if (existingReaction) {
      if (existingReaction.type !== reactionType) {
        existingReaction.type = reactionType;
        await this.reactionRepository.save(existingReaction);
      } else {
        await this.reactionRepository.remove(existingReaction);
      }
    } else {
      const reaction = this.reactionRepository.create({
        user: { id: userId },
        post: { id: postId },
        type: reactionType,
      });
      await this.reactionRepository.save(reaction);
    }

    // Truy vấn lại post mới nhất giống như trong getAllFeeds
    const postWithAuthor = await this.postRepository
      .createQueryBuilder('post')
      .leftJoin('post.author', 'author')
      .leftJoin('post.reactions', 'reaction')
      .where('post.id = :postId', { postId })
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
      .addGroupBy('author.id')
      .getRawOne();

    if (!postWithAuthor) {
      throw new NotFoundException('Post not found after reacting.');
    }

    const [topReactionsRaw, commentCountsRaw, allReactionsRaw] =
      await Promise.all([
        this.postRepository.query(
          `SELECT ranked.post_id, ranked.type
         FROM (
           SELECT r."postId" AS post_id, r.type,
                  COUNT(*) AS count,
                  RANK() OVER (PARTITION BY r."postId" ORDER BY COUNT(*) DESC) AS rank
           FROM reaction r
           WHERE r."postId" = $1
           GROUP BY r."postId", r.type
         ) ranked
         WHERE ranked.rank <= 3`,
          [postId],
        ),

        this.postRepository.query(
          `SELECT "postId", COUNT(*) AS count
         FROM comment
         WHERE "postId" = $1
         GROUP BY "postId"`,
          [postId],
        ),

        this.postRepository.query(
          `SELECT "postId", "userId", type
         FROM reaction
         WHERE "postId" = $1`,
          [postId],
        ),
      ]);

    const topReactions = topReactionsRaw.map((r: any) => r.type);

    const commentCount = commentCountsRaw[0]
      ? parseInt(commentCountsRaw[0].count, 10)
      : 0;

    const reactionsList = allReactionsRaw.map((r: any) => ({
      userId: r.userId,
      type: r.type,
    }));

    return {
      id: postWithAuthor.post_id,
      caption: postWithAuthor.post_caption,
      imageUrl: postWithAuthor.post_imageUrl,
      privacy: postWithAuthor.post_privacy,
      createdAt: postWithAuthor.post_createdAt,
      updatedAt: postWithAuthor.post_updatedAt,
      author: {
        id: postWithAuthor.author_id,
        firstName: postWithAuthor.author_firstName,
        lastName: postWithAuthor.author_lastName,
        avatarUrl: postWithAuthor.author_avatarUrl,
      },
      reaction: {
        list: reactionsList,
        total: parseInt(postWithAuthor.reactionCount, 10),
        top: topReactions,
      },
      commentCount: commentCount,
    };
  }

  async commentPost(
    userId: string,
    postId: string,
    commentPostDto: CommentPostDto,
  ) {
    const { content } = commentPostDto;

    const [post, user] = await Promise.all([
      await this.postRepository.findOneBy({
        id: postId,
      }),
      await this.userRepository.findOneBy({
        id: userId,
      }),
    ]);

    if (!post) {
      throw new NotFoundException('Post not found!');
    }

    const comment = this.commentRepository.create({
      user: { id: userId },
      post: { id: postId },
      content,
    });

    await this.commentRepository.save(comment);

    return {
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      user: {
        avatarUrl: user?.avatarUrl,
        firstName: user?.firstName,
        lastName: user?.lastName,
      },
    };
  }

  async getAllComments(postId: string) {
    const allComments = await this.commentRepository
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.user', 'author')
      .select([
        'comment.id',
        'comment.content',
        'comment.createdAt',
        'author.id',
        'author.firstName',
        'author.lastName',
        'author.avatarUrl',
      ])
      .where('comment.postId = :postId', { postId })
      .orderBy('comment.createdAt', 'DESC')
      .getMany();

    return allComments;
  }
}
