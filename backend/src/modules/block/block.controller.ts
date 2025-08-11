import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BlockService } from './block.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@UseGuards(AuthGuard)
@Controller('blocks')
export class BlockController {
  constructor(private readonly blockService: BlockService) {}

  @Get()
  async getAllBlockedUsers(@Req() req: Request) {
    const user = req.user as JwtPayload;

    return this.blockService.getAllBlockedUsers(user.sub);
  }

  @Post(':userId')
  async blockUser(@Req() req: Request, @Param('userId') userId: string) {
    const user = req.user as JwtPayload;

    return this.blockService.blockUser(user.sub, userId);
  }

  @Delete(':userId')
  async unblockUser(@Req() req: Request, @Param('userId') userId: string) {
    const user = req.user as JwtPayload;

    return this.blockService.unblockUser(user.sub, userId);
  }
}
