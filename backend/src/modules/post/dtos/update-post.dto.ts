import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PostPrivacy } from '../entities/post.entity';

export class UpdatePostDto {
  @IsOptional()
  @IsString()
  caption?: string;

  @IsOptional()
  @IsEnum(PostPrivacy, {
    message: 'Privacy must be one of: public, friends, only_me',
  })
  privacy?: PostPrivacy;
}
