import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { PostService } from './post.service';
import { CreatePostDto } from './dtos/create-post.dto';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { UpdatePostDto } from './dtos/update-post.dto';
import { ReactPostDto } from './dtos/react-post.dto';
import { BlockGuard } from '../block/block.guard';
import { CommentPostDto } from './dtos/comment-post.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@UseGuards(AuthGuard)
@Controller('posts')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Get()
  getMyAllPosts(@Req() req: Request) {
    const { sub } = req.user as JwtPayload;
    return this.postService.getAllPostsByUserId(sub);
  }

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  createPost(
    @Req() req: Request,
    @UploadedFile() file: Express.Multer.File,
    @Body() createPostDto: CreatePostDto,
  ) {
    const { sub } = req.user as JwtPayload;
    return this.postService.createPost(createPostDto, file, sub);
  }

  @Put(':id')
  @UseInterceptors(FileInterceptor('file'))
  updatePost(
    @Req() req: Request,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() updatePostDto: UpdatePostDto,
  ) {
    const { sub } = req.user as JwtPayload;
    return this.postService.updatePost(sub, id, file, updatePostDto);
  }

  @Delete(':postId')
  deletePost(@Param('postId') postId: string) {
    return this.postService.deletePost(postId);
  }

  //----------------------------------------------------------------------//
  @UseGuards(BlockGuard)
  @Post('/react/:userId/:postId')
  reactPost(
    @Req() req: Request,
    @Param('postId') postId: string,
    @Body() reactPostDto: ReactPostDto,
  ) {
    const { sub } = req.user as JwtPayload;
    return this.postService.reactPost(sub, postId, reactPostDto);
  }

  @UseGuards(BlockGuard)
  @Post('/comment/:userId/:postId')
  commentPost(
    @Req() req: Request,
    @Param('postId') postId: string,
    @Body() commentPostDto: CommentPostDto,
  ) {
    const { sub } = req.user as JwtPayload;
    return this.postService.commentPost(sub, postId, commentPostDto);
  }

  @Get('/comment/:postId')
  getAllComments(@Param('postId') postId: string) {
    return this.postService.getAllComments(postId);
  }
}
