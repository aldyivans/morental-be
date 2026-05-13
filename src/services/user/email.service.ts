import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';
import { OtpDto } from '../../data/user/user/dto/otp.dto';
import { ResetPasswordDto } from '../../data/user/user/dto/resetPassword.dto';
import * as ejs from 'ejs';
import * as fs from 'fs';
import { NotificationDto } from '../../data/user/notification/dto/notification.dto';
import { ConfigService } from '@nestjs/config';

dotenv.config();

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(
    private configService: ConfigService
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: true,
      auth: {
        user: this.configService.get<string>('EMAIL'),
        pass: this.configService.get<string>('PASSWORD'),
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }
  async sendOtp(otpDto: OtpDto, fullname: string, country: string) {
    try {
      // Read email template
      const template = fs.readFileSync('templates/otp.html', 'utf-8');
      const templateUs = fs.readFileSync('templates/en/otp.html', 'utf-8');
      const html = ejs.render(
        country === "Indonesia" ? template : templateUs, {
        ...otpDto,
        fullname,
        randomness: new Date()
      });

      let mailOptions = {
        from: `Morental <${this.configService.get<string>('FROM')}>`,
        to: otpDto.email,
        bcc: "",
        subject: "Kode Verifikasi",
        html
      };

      try {
        await this.transporter.sendMail(mailOptions);
        console.log('OTP email sent successfully with transporter 1');
        console.log('Email', otpDto.email);
        console.log('OTP', otpDto.otp);
      } catch (error) {
        console.error('Error sending email with transporter 1', error);
      }
    } catch (error) {
      console.error('Error in sendOtp method:', error);
    }
  }

  async sendResetPassword(resetPasswordDto: ResetPasswordDto, fullname: string) {
    try {
      const template = fs.readFileSync('templates/forgot-password.html', 'utf-8');
      const html = ejs.render(template, {
        fullname,
        randomness: new Date(),
        url: `${this.configService.get<string>('REACT_APP_HOST')}/reset-password?token=${resetPasswordDto.token}&email=${resetPasswordDto.email}`
      });
      console.log(`${this.configService.get<string>('REACT_APP_HOST')}/reset-password?token=${resetPasswordDto.token}&email=${resetPasswordDto.email}`);

      let mailOptions = {
        from: `Morental <${this.configService.get<string>('FROM')}>`,
        to: resetPasswordDto.email,
        subject: "Lupa Kata Sandi",
        bcc: "",
        html
      };

      try {
        await this.transporter.sendMail(mailOptions);
        console.log('Reset Password email sent successfully with transporter 1');
      } catch (error) {
        console.error('Error sending email with transporter 1', error);
      }
    } catch (error) {
      console.error('Error in send Reset Password method:', error);
    }
  }

  async sendNotification(notification: NotificationDto) {
    try {
      const template = fs.readFileSync('templates/status.html', 'utf-8');
      const html = ejs.render(template, {
        ...notification,
        ticketCode: notification?.ticketCode ?? "",
        url: notification.url ?? "",
        randomness: new Date()
      });

      let mailOptions = {
        from: `Morental <${this.configService.get<string>('FROM')}>`,
        to: notification.recipient.email,
        bcc: "",
        subject: notification.message,
        html
      };

      try {
        await this.transporter.sendMail(mailOptions);
        console.log('Notification email sent successfully with transporter 1');
      } catch (error) {
        console.error('Error sending email with transporter 1', error);
      }
    } catch (error) {
      console.error('Error in send Notification method:', error);
    }
  }

  async sendBlastNotification(notification: NotificationDto, country?: string, category?: string) {
    try {
      // const template = fs.readFileSync('templates/announcement.html', 'utf-8');
      const templateZoolyfe = fs.readFileSync('templates/announcement-zoolyfe.html', 'utf-8');
      const templateUs = fs.readFileSync('templates/en/announcement.html', 'utf-8');

      const selectedTemplate = country === "Indonesia" ? templateZoolyfe : templateUs;
      const url = category === "ZOO_LYFE" ? `https://zoolyfe.id/hexohm?name=${notification.recipient.fullname}&email=${notification.recipient.email}&phone=${notification.recipient.phoneNumber}` : `${this.configService.get<string>('REACT_APP_HOST')}/announcement/${notification.claimId}/detail`;

      const data = {
        ...notification,
        randomness: new Date(),
        url
      }

      const html = ejs.render(selectedTemplate, data);

      let mailOptions = {
        from: `Morental <${this.configService.get<string>('FROM')}>`,
        to: notification.recipient.email,
        bcc: "",
        subject: `Pengumuman: ${notification.title}`,
        html
      };

      try {
        await this.transporter.sendMail(mailOptions);
        console.log('Blast Notification email sent successfully with transporter 1');
      } catch (error) {
        console.error('Error sending email with transporter 1', error);
      }
    } catch (error) {
      console.error('Error in send Blast Notification method:', error);
    }
  }

  async sendBlastInvitation(notification: NotificationDto) {
    try {
      const template = fs.readFileSync('templates/nfc-upgrade.html', 'utf-8');
      const html = ejs.render(template, {
        ...notification,
        randomness: new Date(),
        hexId: notification?.recipient?.hexId,
        url: `${this.configService.get<string>('REACT_APP_HOST')}/ticket/create?modId=${notification?.recipient?._id}`
      });

      let mailOptions = {
        from: `Morental <${this.configService.get<string>('FROM')}>`,
        to: notification.recipient.owner.email,
        bcc: "",
        subject: notification.title,
        html
      };

      try {
        await this.transporter.sendMail(mailOptions);
        console.log('Blast Invitiation email sent successfully with transporter 1');
      } catch (error) {
        console.error('Error sending email with transporter 1', error);
      }
    } catch (error) {
      console.error('Error in send Blast Invitiation method:', error);
    }
  }

  async sendRejectNotification(notification: NotificationDto, image?: string) {
    try {
      const template = fs.readFileSync('templates/reject-mod.html', 'utf-8');
      const html = ejs.render(template, {
        ...notification,
        randomness: new Date(),
        image,
        url: `${this.configService.get<string>('REACT_APP_HOST')}/my-mod/create?hexId=${notification?.hexId}`
      });

      let mailOptions = {
        from: `Morental <${this.configService.get<string>('FROM')}>`,
        to: notification.recipient.email,
        bcc: "",
        subject: `Pendaftaran Hexohm Ditolak`,
        html
      };

      try {
        await this.transporter.sendMail(mailOptions);
        console.log('Reject Notification email sent successfully with transporter 1');
      } catch (error) {
        console.error('Error sending email with transporter 1', error);
      }
    } catch (error) {
      console.error('Error in send Reject Notification method:', error);
    }
  }

  async sendEventNotification(notification: NotificationDto) {
    try {
      const template = fs.readFileSync('templates/event.html', 'utf-8');
      const html = ejs.render(template, {
        ...notification,
        randomness: new Date()
      });

      let mailOptions = {
        from: `Morental <${this.configService.get<string>('FROM')}>`,
        to: notification.recipient.email,
        bcc: "",
        subject: notification.message,
        html
      };

      try {
        await this.transporter.sendMail(mailOptions);
        console.log('Notification email sent successfully with transporter 1');
      } catch (error) {
        console.error('Error sending email with transporter 1', error);
      }
    } catch (error) {
      console.error('Error in send Notification method:', error);
    }
  }
}
