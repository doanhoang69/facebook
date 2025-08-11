import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class ForgetPassword {
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
