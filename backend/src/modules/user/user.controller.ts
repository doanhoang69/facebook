import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Req,
  Query,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { UsersService } from './user.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';
import { BlockGuard } from '../block/block.guard';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { CreateUserDto } from './dtos/create-user.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@UseGuards(AuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('/me')
  findMe(@Req() req: Request) {
    const { sub } = req.user as JwtPayload;

    return this.usersService.findMe(sub);
  }

  @Post('/signup')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  searchUsers(@Req() req: Request, @Query('kw') kw: string) {
    const { sub } = req.user as JwtPayload;
    return this.usersService.searchUsers(kw, sub);
  }

  @UseGuards(BlockGuard)
  @Get(':targetId/:userId')
  findOne(
    @Param('targetId') targetId: string,
    @Param('userId') userId: string,
  ) {
    return this.usersService.findOne(targetId, userId);
  }

  @UseInterceptors(FileInterceptor('image'))
  @Post('/avatar')
  uploadAvatar(
    @Req() req: Request,
    @UploadedFile() image: Express.Multer.File,
  ) {
    const { sub } = req.user as JwtPayload;
    return this.usersService.uploadAvatar(sub, image);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
