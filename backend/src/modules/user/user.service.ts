import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { ILike, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import {
  FriendRequest,
  FriendRequestStatus,
} from '../friend-request/entities/friend-request.entity';
import { StorageService } from 'src/libs/storage/storage.service';
import * as sharp from 'sharp';
import { v4 as uuid } from 'uuid';

@Injectable()
export class UsersService {
  constructor(
    private readonly storageService: StorageService,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(FriendRequest)
    private readonly friendRequestRepository: Repository<FriendRequest>,
  ) {}

  async findMe(userId: string) {
    const user = await this.userRepository.findOneBy({
      id: userId,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl,
    };
  }

  async create(createUserDto: CreateUserDto) {
    const { email, password } = createUserDto;

    const existingEmail = await this.userRepository.findOneBy({ email });

    if (existingEmail) {
      throw new BadRequestException('This email is already taken!');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    await this.userRepository.save(newUser);

    return {
      message: 'Create user successfully!',
    };
  }

  async searchUsers(kw: string | undefined, currentUserId: string) {
    const [users, friendRelations, pendingFriendRequests] = await Promise.all([
      this.userRepository.find({
        select: [
          'id',
          'avatarUrl',
          'firstName',
          'lastName',
          'hometown',
          'currentCity',
        ],
        where: kw
          ? [{ firstName: ILike(`%${kw}%`) }, { lastName: ILike(`%${kw}%`) }]
          : undefined,
      }),

      this.friendRequestRepository.find({
        where: [
          {
            sender: { id: currentUserId },
            status: FriendRequestStatus.ACCEPTED,
          },
          {
            receiver: { id: currentUserId },
            status: FriendRequestStatus.ACCEPTED,
          },
        ],
        relations: ['sender', 'receiver'],
      }),

      this.friendRequestRepository.find({
        where: [
          {
            sender: { id: currentUserId },
            status: FriendRequestStatus.PENDING,
          },
          {
            receiver: { id: currentUserId },
            status: FriendRequestStatus.PENDING,
          },
        ],
        relations: ['sender', 'receiver'],
      }),
    ]);

    const friendIds = friendRelations.map((fr) =>
      fr.sender.id === currentUserId ? fr.receiver.id : fr.sender.id,
    );

    const sentRequests = pendingFriendRequests
      .filter((fr) => fr.sender.id === currentUserId)
      .map((fr) => fr.receiver.id);

    const receivedRequests = pendingFriendRequests
      .filter((fr) => fr.receiver.id === currentUserId)
      .map((fr) => fr.sender.id);

    const results = users
      .filter((user) => user.id !== currentUserId)
      .map((user) => {
        let relationship: 'FRIEND' | 'ISPENDING' | 'ISRECEIVED' | 'NONE' =
          'NONE';

        if (friendIds.includes(user.id)) {
          relationship = 'FRIEND';
        } else if (sentRequests.includes(user.id)) {
          relationship = 'ISPENDING';
        } else if (receivedRequests.includes(user.id)) {
          relationship = 'ISRECEIVED';
        }

        return {
          ...user,
          relationship,
        };
      });

    return results;
  }

  async findOne(id: string, currentUserId: string) {
    const [user, friendRelations, pendingFriendRequests] = await Promise.all([
      this.userRepository.findOne({
        where: {
          id,
        },
        relations: ['posts'],
      }),

      this.friendRequestRepository.find({
        where: [
          { sender: { id }, status: FriendRequestStatus.ACCEPTED },
          { receiver: { id }, status: FriendRequestStatus.ACCEPTED },
        ],
        relations: ['sender', 'receiver'],
      }),

      this.friendRequestRepository.find({
        where: [
          { sender: { id }, status: FriendRequestStatus.PENDING },
          { receiver: { id }, status: FriendRequestStatus.PENDING },
        ],
        relations: ['sender', 'receiver'],
      }),
    ]);

    const friendIds = friendRelations.map((fr) =>
      fr.sender.id === id ? fr.receiver.id : fr.sender.id,
    );

    const sentRequests = pendingFriendRequests
      .filter((fr) => fr.sender.id === id)
      .map((fr) => fr.receiver.id);

    const receivedRequests = pendingFriendRequests
      .filter((fr) => fr.receiver.id === id)
      .map((fr) => fr.sender.id);

    let relationship: 'FRIEND' | 'ISPENDING' | 'ISRECEIVED' | 'NONE' = 'NONE';

    if (friendIds.includes(currentUserId)) {
      relationship = 'FRIEND';
    } else if (sentRequests.includes(currentUserId)) {
      relationship = 'ISPENDING';
    } else if (receivedRequests.includes(currentUserId)) {
      relationship = 'ISRECEIVED';
    }

    return {
      ...user,
      relationship,
    };
  }

  async uploadAvatar(userId: string, image: Express.Multer.File) {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.avatarUrl) {
      const oldKey = user.avatarUrl.split('.amazonaws.com/')[1];
      if (oldKey) {
        await this.storageService.delete(oldKey);
      }
    }

    const processedImage = await sharp(image.buffer)
      .resize(168, 168)
      .webp()
      .toBuffer();

    const fileName = `avatars/${uuid()}.webp`;

    await this.storageService.upload(processedImage, fileName);

    const avatarUrl = this.storageService.getPublicUrl(fileName);
    user.avatarUrl = avatarUrl;
    await this.userRepository.save(user);

    return avatarUrl;
  }

  async remove(id: string) {
    const user = await this.userRepository.findOneBy({ id });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.delete({
      id,
    });

    return {
      message: 'Delete user successfully',
    };
  }
}
