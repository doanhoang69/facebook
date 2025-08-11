import { Inject, Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
    private readonly configService: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASSWORD'),
      },
    });
  }

  async sendTokenEmail(email: string) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const mailOptions = {
      from: this.configService.get<string>('EMAIL_USER'),
      to: email,
      subject: 'Reset Password Code',
      html: `
      <p>Here is your reset password code:</p>
      <h2 style="color: #2d89ef;">${otp}</h2>
      <p>This code will expire in 15 minutes.</p>
      `,
    };

    await this.redisClient.set(`otp:${email}`, otp, 'EX', 300);
    await this.transporter.sendMail(mailOptions);
  }

  async verifyOtp(email: string, otp: string) {
    const storedOtp = await this.redisClient.get(`otp:${email}`);

    if (otp === storedOtp) {
      await this.redisClient.del(`otp:${email}`);
      return true;
    }

    return false;
  }
}
