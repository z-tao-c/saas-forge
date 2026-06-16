export type MailAddress = string | string[];
export type SendMailOptions = {
  from?: string;
  to: MailAddress;
  subject: string;
  text?: string;
  html?: string;
  cc?: MailAddress | undefined;
  bcc?: MailAddress | undefined;
};

export interface MailClient {
  send(options: SendMailOptions): Promise<void>;
}

export const MAIL_CLIENT = Symbol('MAIL_CLIENT');
