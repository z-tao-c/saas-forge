import nodemailer from 'nodemailer';
import type Mail from 'nodemailer/lib/mailer';
import type { MailClient, SendMailOptions } from '../mail.type';
import { loadSmtpConfig } from './smtp.config';
import type { SmtpConfig } from './smtp.type';

export class SmtpMailClient implements MailClient {
  private readonly transporter: nodemailer.Transporter;
  private readonly defaultFrom: string;

  constructor(config: SmtpConfig = loadSmtpConfig()) {
    this.defaultFrom = config.defaultFrom;

    this.transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,

      auth:
        config.user && config.pass
          ? {
              user: config.user,
              pass: config.pass,
            }
          : undefined,
    });
  }

  async send(options: SendMailOptions): Promise<void> {
    const mailOptions: Mail.Options = {
      from: options.from ?? this.defaultFrom,

      to: Array.isArray(options.to)
        ? options.to.join(',')
        : options.to,

      cc: options.cc
        ? Array.isArray(options.cc)
          ? options.cc.join(',')
          : options.cc
        : undefined,

      bcc: options.bcc
        ? Array.isArray(options.bcc)
          ? options.bcc.join(',')
          : options.bcc
        : undefined,

      subject: options.subject,

      text: options.text,
      html: options.html,
    };

    await this.transporter.sendMail(mailOptions);
  }
}
