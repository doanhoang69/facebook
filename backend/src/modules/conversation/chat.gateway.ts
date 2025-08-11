import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import * as cookie from 'cookie';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { Message } from './entities/message.entity';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: ['http://localhost:5173'],
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  private onlineUsers = new Set<string>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const cookieHeader = client.handshake.headers.cookie || '';
      const parsedCookies = cookie.parse(cookieHeader);
      const token = parsedCookies['accessToken'];

      if (!token) throw new Error('No token found');

      const { sub } = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.get<string>('ACCESS_TOKEN_SECRET'),
      });

      client.data.userId = sub;
      client.join(sub);

      this.onlineUsers.add(sub);

      this.server.emit('user_online', { userId: sub });
    } catch (err) {
      console.error('Socket connection failed:', err.message);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data.userId as string;
    if (!userId) return;

    client.leave(userId);

    this.onlineUsers.delete(userId);

    this.server.emit('user_offline', { userId });
  }

  async sendMessage(toUserId: string, message: Partial<Message>) {
    this.server.to(toUserId).emit('newMessage', message);
  }

  async sendMessageToUser(userId: string) {
    this.server.to(userId).emit('conversation:new');
  }
}
