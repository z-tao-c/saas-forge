export type SmsTemplate =
  | 'login'
  | 'password-reset'
  | 'marketing'
  | (string & {});

export type SendSmsOptions = {
  phoneNumber: string;
  code?: string;
  message?: string;
  template?: SmsTemplate;
  signName?: string;
  metadata?: Record<string, unknown>;
};

export interface SmsProvider {
  send(options: SendSmsOptions): Promise<void>;
}

export const SMS_PROVIDER = Symbol('SMS_PROVIDER');
