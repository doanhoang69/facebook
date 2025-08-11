import {
  Controller,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { StoryService } from './story.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { FileInterceptor } from '@nestjs/platform-express';

@UseGuards(AuthGuard)
@Controller('story')
export class StoryController {
  constructor(private readonly storyService: StoryService) {}

  @Post('view/:storyId')
  viewStory(@Req() req: Request, @Param('storyId') storyId: string) {
    const { sub } = req.user as JwtPayload;

    return this.storyService.viewStory(sub, storyId);
  }

  @Get()
  getAllStories(@Req() req: Request) {
    const { sub } = req.user as JwtPayload;

    return this.storyService.getAllStories(sub);
  }

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  createStory(@Req() req: Request, @UploadedFile() file: Express.Multer.File) {
    const { sub } = req.user as JwtPayload;

    return this.storyService.createStory(sub, file);
  }

  @Get('viewers/:storyId')
  getViewers(@Req() req: Request, @Param('storyId') storyId: string) {
    const { sub } = req.user as JwtPayload;

    return this.storyService.getViewers(sub, storyId);
  }
}
