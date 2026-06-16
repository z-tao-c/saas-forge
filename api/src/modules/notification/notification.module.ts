import { Module } from '@nestjs/common';
import { MailService } from './mail/mail.service.js';
import { MAIL_CLIENT } from './mail/mail.type.js';
import { SmtpMailClient } from './mail/smtp/smtp-mail.client.js';
import { SimulatorSmsProvider } from './sms/provider/simulator-sms.provider.js';
import { SmsService } from './sms/sms.service.js';
import { SMS_PROVIDER } from './sms/sms.type.js';

@Module({
  providers: [
    {
      provide: MAIL_CLIENT,
      useFactory: () => new SmtpMailClient(),
    },
    {
      provide: SMS_PROVIDER,
      useFactory: () => new SimulatorSmsProvider(),
    },
    MailService,
    SmsService,
  ],
  exports: [MailService, SmsService],
})
export class NotificationModule {}
