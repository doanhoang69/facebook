import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
} from 'class-validator';
import { Gender } from '../entities/user.entity';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsString()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsEnum(Gender, { message: 'Gender must be either "male" or "female"' })
  gender: Gender;

  @IsDateString(
    {},
    { message: 'dateOfBirth must be a valid ISO 8601 date string' },
  )
  dateOfBirth: string;
}
