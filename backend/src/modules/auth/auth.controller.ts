import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Res,
  HttpCode,
  HttpStatus,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginUser } from './dtos/login-user.dto';
import { ForgetPassword } from './dtos/forget-pwd.dto';
import { VerifyOtp } from './dtos/verify-otp.dto';
import { Request, Response } from 'express';
import { ResetPassword } from './dtos/reset-pwd.dto';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/login')
  async login(@Body() loginUser: LoginUser, @Res() res: Response) {
    const { accessToken, refreshToken } =
      await this.authService.login(loginUser);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      message: 'Login successfully',
    });
  }

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Post('/logout')
  async logout(@Res() res: Response) {
    res.clearCookie('accessToken', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    });

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    });

    res.json({
      message: 'Logged out successfully',
    });
  }

  @Post('/refresh')
  async refresh(@Req() req: Request, @Res() res: Response) {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    const { accessToken } = await this.authService.refreshToken(refreshToken);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
    });

    return res.json({ message: 'Access token refreshed successfully' });
  }

  @Post('/forgetPassword')
  async forgetPassword(@Body() forgetPassword: ForgetPassword) {
    const { email } = forgetPassword;

    return await this.authService.forgetPassword(email);
  }

  @Post('/verifyOtp')
  async verifyOtp(@Body() verifyOtp: VerifyOtp) {
    return await this.authService.verifyOtp(verifyOtp);
  }

  @Post('resetPassword')
  async resetPassword(@Body() resetPassword: ResetPassword) {
    return await this.authService.resetPassword(resetPassword);
  }
}
