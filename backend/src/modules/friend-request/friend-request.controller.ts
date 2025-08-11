import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { FriendRequestService } from './friend-request.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { BlockGuard } from '../block/block.guard';

@UseGuards(AuthGuard)
@Controller('friend-request')
export class FriendRequestController {
  constructor(private readonly friendRequestService: FriendRequestService) {}

  @Get('pending')
  async getMyPendingRequests(@Req() req: Request) {
    const user = req.user as JwtPayload;

    return this.friendRequestService.getAllPendingRequests(user.sub);
  }

  @UseGuards(BlockGuard)
  @Post('send/:receiverId')
  async sendRequest(
    @Req() req: Request,
    @Param('receiverId') receiverId: string,
  ) {
    const user = req.user as JwtPayload;
    const senderId = user.sub;

    return this.friendRequestService.sendFriendRequest(senderId, receiverId);
  }

  @UseGuards(BlockGuard)
  @Post('cancel/:receiverId')
  async cancelRequest(
    @Req() req: Request,
    @Param('receiverId') receiverId: string,
  ) {
    const user = req.user as JwtPayload;
    const senderId = user.sub;

    return this.friendRequestService.cancelRequest(senderId, receiverId);
  }

  @UseGuards(BlockGuard)
  @Post('accept/:targetId')
  async acceptRequest(
    @Req() req: Request,
    @Param('targetId') targetId: string,
  ) {
    const user = req.user as JwtPayload;
    const receiverId = user.sub;

    return this.friendRequestService.acceptFriendRequest(targetId, receiverId);
  }

  @UseGuards(BlockGuard)
  @Post('decline/:targetId')
  async declineRequest(
    @Req() req: Request,
    @Param('targetId') targetId: string,
  ) {
    const user = req.user as JwtPayload;
    const receiverId = user.sub;

    return this.friendRequestService.declineFriendRequest(targetId, receiverId);
  }

  @Get('friends')
  async getMyFriends(@Req() req: Request) {
    const user = req.user as JwtPayload;
    return this.friendRequestService.getAllFriends(user.sub);
  }

  @Delete('friends/:friendId')
  async unfriend(@Req() req: Request, @Param('friendId') friendId: string) {
    const user = req.user as JwtPayload;
    return this.friendRequestService.unfriend(user.sub, friendId);
  }
}
