import type { SendSmsOptions, SmsProvider } from '../sms.type';

export class SimulatorSmsProvider implements SmsProvider {
  private readonly webhookUrl: string | undefined;
  private readonly webhookToken: string | undefined;
  private readonly defaultSignName: string | undefined;

  constructor() {
    this.webhookUrl = process.env.SMS_WEBHOOK_URL;
    this.webhookToken = process.env.SMS_WEBHOOK_TOKEN;
    this.defaultSignName = process.env.SMS_DEFAULT_SIGN_NAME;
  }

  async send(options: SendSmsOptions): Promise<void> {
    if (!this.webhookUrl) {
      if (process.env.NODE_ENV !== 'production') {
        console.info(
          `[sms:simulator] ${options.phoneNumber}: ${options.code ?? options.message ?? ''}`,
        );
        return;
      }

      throw new Error(
        'SMS_WEBHOOK_URL is required in production to send SMS messages.',
      );
    }

    const headers: Record<string, string> = {
      'content-type': 'application/json',
    };

    if (this.webhookToken) {
      headers.authorization = `Bearer ${this.webhookToken}`;
    }

    const signName = options.signName ?? this.defaultSignName;

    const response = await fetch(this.webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        phoneNumber: options.phoneNumber,
        ...(options.code ? { code: options.code } : {}),
        ...(options.message ? { message: options.message } : {}),
        template: options.template ?? 'default',
        ...(signName ? { signName } : {}),
        ...(options.metadata ? { metadata: options.metadata } : {}),
      }),
    });

    if (!response.ok) {
      throw new Error(
        `SMS simulator request failed with status ${response.status}.`,
      );
    }
  }
}
