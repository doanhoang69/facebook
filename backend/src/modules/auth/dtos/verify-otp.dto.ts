import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class VerifyOtp {
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  otp: string;
}
