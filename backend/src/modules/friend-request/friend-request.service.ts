import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FriendRequest,
  FriendRequestStatus,
  FriendStatus,
} from './entities/friend-request.entity';
import { In, Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { Notification } from '../notification/entities/notification.entity';
import { NotificationGateway } from '../notification/notification.gateway';
import { StorageService } from 'src/libs/storage/storage.service';

@Injectable()
export class FriendRequestService {
  constructor(
    private readonly storageService: StorageService,
    @InjectRepository(FriendRequest)
    private readonly friendRequestRepository: Repository<FriendRequest>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  async getAllPendingRequests(userId: string) {
    const requests = await this.friendRequestRepository.find({
      where: {
        receiver: { id: userId },
        status: FriendRequestStatus.PENDING,
      },
      relations: ['sender'],
    });

    return requests.map((request) => ({
      id: request.id,
      sender: {
        firstName: request.sender.firstName,
        lastName: request.sender.lastName,
        avatarUrl: request.sender.avatarUrl,
      },
    }));
  }

  async sendFriendRequest(senderId: string, receiverId: string) {
    if (senderId === receiverId) {
      throw new BadRequestException('Cannot send friend request to yourself');
    }

    const existing = await this.friendRequestRepository.findOne({
      where: [
        {
          sender: { id: senderId },
          receiver: { id: receiverId },
          status: In([
            FriendRequestStatus.PENDING,
            FriendRequestStatus.ACCEPTED,
          ]),
        },
        {
          sender: { id: receiverId },
          receiver: { id: senderId },
          status: In([
            FriendRequestStatus.PENDING,
            FriendRequestStatus.ACCEPTED,
          ]),
        },
      ],
    });

    if (existing) {
      throw new BadRequestException('Friend request already sent.');
    }

    const request = this.friendRequestRepository.create({
      sender: { id: senderId },
      receiver: { id: receiverId },
    });

    const [sender] = await Promise.all([
      this.userRepository.findOneBy({ id: senderId }),
      this.friendRequestRepository.save(request),
    ]);

    if (!sender) {
      throw new NotFoundException('User not found');
    }

    const notification = this.notificationRepository.create({
      user: { id: receiverId },
      sender: { id: senderId },
      type: 'friend_request',
    });

    await this.notificationRepository.save(notification);

    await this.notificationGateway.sendNotificationToUser(receiverId);

    return { status: FriendStatus.SENT_REQUEST };
  }

  async cancelRequest(senderId: string, receiverId: string) {
    const existing = await this.friendRequestRepository.findOne({
      where: [
        {
          sender: { id: senderId },
          receiver: { id: receiverId },
          status: FriendRequestStatus.PENDING,
        },
      ],
    });

    if (!existing) {
      throw new BadRequestException('Friend request not exists.');
    }

    await Promise.all([
      this.friendRequestRepository.remove(existing),
      this.notificationRepository.delete({
        user: { id: receiverId },
        sender: { id: senderId },
        type: 'friend_request',
      }),
    ]);

    return { success: true, message: 'Cancelled request!' };
  }

  async acceptFriendRequest(senderId: string, receiverId: string) {
    const friendRequest = await this.friendRequestRepository.findOneBy({
      sender: { id: senderId },
      receiver: { id: receiverId },
      status: FriendRequestStatus.PENDING,
    });

    if (!friendRequest) {
      throw new NotFoundException('Friend request not found');
    }

    const [receiver] = await Promise.all([
      this.userRepository.findOneBy({ id: receiverId }),
      this.friendRequestRepository.update(
        { id: friendRequest.id },
        {
          status: FriendRequestStatus.ACCEPTED,
        },
      ),
      this.notificationRepository.delete({
        user: { id: receiverId },
        sender: { id: senderId },
        type: 'friend_request',
      }),
    ]);

    if (!receiver) throw new NotFoundException('User not found');

    const notification = this.notificationRepository.create({
      user: { id: senderId },
      sender: { id: receiverId },
      type: 'friend_request_accepted',
      message: `${receiver.firstName} ${receiver.lastName} has accepted your friend request!`,
    });

    await this.notificationRepository.save(notification);

    return { status: FriendStatus.FRIEND };
  }

  async declineFriendRequest(senderId: string, receiverId: string) {
    const request = await this.friendRequestRepository.findOneBy({
      sender: { id: senderId },
      receiver: { id: receiverId },
      status: FriendRequestStatus.PENDING,
    });

    if (!request) {
      throw new NotFoundException('Request not found!');
    }

    await this.friendRequestRepository.remove(request);

    return { success: true, message: 'Friend request rejected' };
  }

  async getAllFriends(userId: string) {
    const friendship = await this.friendRequestRepository.find({
      where: [
        {
          sender: { id: userId },
          status: FriendRequestStatus.ACCEPTED,
        },
        {
          receiver: { id: userId },
          status: FriendRequestStatus.ACCEPTED,
        },
      ],
      relations: ['sender', 'receiver'],
    });

    const friends = friendship.map((relation) => {
      const friend =
        relation.sender.id === userId ? relation.receiver : relation.sender;

      return {
        id: friend.id,
        firstName: friend.firstName,
        lastName: friend.lastName,
        avatarUrl: friend.avatarUrl,
      };
    });

    return friends;
  }

  async unfriend(userId: string, friendId: string) {
    const user = await this.userRepository.findOneBy({
      id: friendId,
    });

    if (!user) {
      throw new NotFoundException('User not found!');
    }

    const friendship = await this.friendRequestRepository.findOne({
      where: [
        {
          sender: { id: userId },
          receiver: { id: friendId },
        },
        {
          sender: { id: friendId },
          receiver: { id: userId },
        },
      ],
    });

    if (!friendship) {
      throw new BadRequestException('You two are not friends');
    }

    await this.friendRequestRepository.remove(friendship);

    return {
      success: true,
      message: 'Unfriend successfully!',
    };
  }
}
