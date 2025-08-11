import { IsNotEmpty, IsString } from 'class-validator';

export class ResetPassword {
  @IsString()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  newPassword: string;

  @IsString()
  @IsNotEmpty()
  repeatNewPassword: string;
}
