import { Inject, Injectable } from '@nestjs/common';
import {
  SMS_PROVIDER,
  type SendSmsOptions,
  type SmsProvider,
} from './sms.type';

@Injectable()
export class SmsService {
  constructor(
    @Inject(SMS_PROVIDER)
    private readonly smsProvider: SmsProvider,
  ) {}

  async send(options: SendSmsOptions): Promise<void> {
    await this.smsProvider.send(options);
  }
}
