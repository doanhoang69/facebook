import { IsNotEmpty, IsString } from 'class-validator';

export class SendMessageDto {
  @IsString()
  @IsNotEmpty()
  friendId: string;

  @IsString()
  @IsNotEmpty()
  content: string;
}
