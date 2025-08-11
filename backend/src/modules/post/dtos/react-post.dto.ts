import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ReactionType } from '../entities/reaction.entity';

export class ReactPostDto {
  @IsString()
  @IsNotEmpty()
  @IsEnum(ReactionType, {
    message: 'Reactions can only be: "like", "haha", "love", "wow", ...',
  })
  reactionType: ReactionType;
}
