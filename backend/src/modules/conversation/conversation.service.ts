import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Conversation } from './entities/conversation.entity';
import { Repository } from 'typeorm';
import { SendMessageDto } from './dtos/send-message.dto';
import { Message } from './entities/message.entity';
import { ChatGateway } from './chat.gateway';

@Injectable()
export class ConversationService {
  constructor(
    private readonly messageGateway: ChatGateway,
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
  ) {}

  async getAllMyConversations(userId: string) {
    const conversations = await this.conversationRepository
      .createQueryBuilder('conv')
      .leftJoinAndSelect('conv.lastMessage', 'lastMessage')
      .leftJoinAndSelect('lastMessage.sender', 'sender')
      .leftJoinAndSelect('conv.user1', 'user1')
      .leftJoinAndSelect('conv.user2', 'user2')
      .where('conv.user1.id = :userId OR conv.user2.id = :userId', { userId })
      .orderBy('lastMessage.createdAt', 'DESC')
      .getMany();

    const formattedConversations = conversations.map((conv) => {
      const partner = conv.user1.id === userId ? conv.user2 : conv.user1;

      return {
        convId: conv.id,
        lastMessage: {
          content: conv.lastMessage.content,
          senderId: conv.lastMessage.sender.id,
          isRead: conv.lastMessage.isRead,
          createdAt: conv.lastMessage.createdAt,
        },
        partner: {
          id: partner.id,
          firstName: partner.firstName,
          lastName: partner.lastName,
          avatarUrl: partner.avatarUrl,
        },
      };
    });

    return formattedConversations;
  }

  async getConvMessages(userId: string, friendId: string) {
    const conversation = await this.conversationRepository.findOne({
      where: [
        { user1: { id: userId }, user2: { id: friendId } },
        { user1: { id: friendId }, user2: { id: userId } },
      ],
      relations: ['messages', 'messages.sender', 'messages.receiver'],
      order: {
        messages: {
          createdAt: 'ASC',
        },
      },
    });

    if (!conversation) {
      return [];
    }

    const formattedMessages = conversation.messages.map((msg) => ({
      id: msg.id,
      content: msg.content,
      createdAt: msg.createdAt,
      sender: {
        id: msg.sender.id,
        firstName: msg.sender.firstName,
        lastName: msg.sender.lastName,
        avatarUrl: msg.sender.avatarUrl,
      },
    }));

    return formattedMessages;
  }

  async sendMessage(userId: string, sendMessageDto: SendMessageDto) {
    const { friendId, content } = sendMessageDto;

    const [userA, userB] = [userId, friendId].sort();

    let conversation = await this.conversationRepository.findOne({
      where: { user1: { id: userA }, user2: { id: userB } },
      relations: ['user1', 'user2'],
    });

    if (!conversation) {
      conversation = this.conversationRepository.create({
        user1: { id: userA },
        user2: { id: userB },
      });
      await this.conversationRepository.save(conversation);
    }

    const message = this.messageRepository.create({
      sender: { id: userId },
      receiver: { id: friendId },
      content,
      conversation,
    });

    await this.messageRepository.save(message);

    this.messageGateway.sendMessage(friendId, {
      id: message.id,
      content,
      sender: message.sender,
      createdAt: message.createdAt,
    });

    this.messageGateway.sendMessageToUser(friendId);

    conversation.lastMessage = message;

    await this.conversationRepository.save(conversation);

    return {
      id: message.id,
      content: message.content,
      sender: message.sender,
      createdAt: message.createdAt,
    };
  }

  async markAsRead(userId: string) {
    await this.messageRepository
      .createQueryBuilder()
      .update()
      .set({ isRead: true })
      .where('receiverId = :userId', { userId })
      .execute();
  }
}
