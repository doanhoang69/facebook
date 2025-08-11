import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { SendMessageDto } from './dtos/send-message.dto';

@UseGuards(AuthGuard)
@Controller('conversations')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Get()
  getAllMyConversations(@Req() req: Request) {
    const { sub } = req.user as JwtPayload;

    return this.conversationService.getAllMyConversations(sub);
  }

  @Get(':friendId')
  getConvMessages(@Req() req: Request, @Param('friendId') friendId: string) {
    const { sub } = req.user as JwtPayload;

    return this.conversationService.getConvMessages(sub, friendId);
  }

  @Post('/chat')
  sendMessage(@Req() req: Request, @Body() sendMessageDto: SendMessageDto) {
    const { sub } = req.user as JwtPayload;

    return this.conversationService.sendMessage(sub, sendMessageDto);
  }

  @Put('/markAsRead')
  markAsRead(@Req() req: Request) {
    const { sub } = req.user as JwtPayload;

    return this.conversationService.markAsRead(sub);
  }
}
