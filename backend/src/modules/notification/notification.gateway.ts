import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  OnGatewayConnection,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationService } from './notification.service';
import * as cookie from 'cookie';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { UnauthorizedException } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:5173'],
    credentials: true,
  },
})
export class NotificationGateway implements OnGatewayConnection {
  @WebSocketServer() server: Server;

  constructor(
    private readonly notificationService: NotificationService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const cookieHeader = client.handshake.headers.cookie || '';
      const parsedCookies = cookie.parse(cookieHeader);
      const token = parsedCookies['accessToken'];

      if (!token) {
        throw new UnauthorizedException('Token is missing');
      }

      const { sub } = this.jwtService.verify<JwtPayload>(token, {
        secret: this.configService.get<string>('ACCESS_TOKEN_SECRET'),
      });

      client.data.userId = sub;
      client.join(sub);
    } catch (err) {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      client.leave(userId);
    }
  }

  async sendNotificationToUser(userId: string) {
    this.server.to(userId).emit('notification:new');
  }

  @SubscribeMessage('markNotificationsAsRead')
  async markNotificationsAsRead(@ConnectedSocket() client: Socket) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.notificationService.markAllAsRead(userId);
    this.server.to(client.id).emit('notificationCountUpdated', 0);
  }
}
