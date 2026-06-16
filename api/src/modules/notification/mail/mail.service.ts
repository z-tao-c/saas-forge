import { Inject, Injectable } from '@nestjs/common';
import {
    MAIL_CLIENT,
    type MailClient,
    type SendMailOptions,
} from './mail.type';

@Injectable()
export class MailService {
    constructor(
        @Inject(MAIL_CLIENT)
        private readonly mailClient: MailClient,
    ) { }

    async send(options: SendMailOptions): Promise<void> {
        await this.mailClient.send(options);
    }
}