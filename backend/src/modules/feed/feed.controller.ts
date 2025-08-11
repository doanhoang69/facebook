import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { FeedService } from './feed.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@UseGuards(AuthGuard)
@Controller('feeds')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get()
  async getMyAllFeeds(
    @Req() req: Request,
    @Query('lastCreatedAt') lastCreatedAt?: string,
  ) {
    const user = req.user as JwtPayload;
    return this.feedService.getAllFeeds(user.sub, lastCreatedAt);
  }
}
