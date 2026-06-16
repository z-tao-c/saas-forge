import { Injectable } from '@nestjs/common';
import { betterAuth, type Auth as BetterAuthInstance } from 'better-auth';
import { Pool } from 'pg';
import { v7 as uuidv7 } from 'uuid';
import { CacheService } from '../cache/service/cache.service';
import { MailService } from '../notification/mail/mail.service';
import { createResetPasswordMailTemplate } from '../notification/mail/template/reset-password-mail.template';
import { SmsService } from '../notification/sms/sms.service';
import { buildSocialProviders } from './providers';
import { createAuthSecondaryStorage } from './storage/secondary-storage';
import type { BetterAuthOptions } from './type';
import { AuditLogService } from '../audit/services/audit-log.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { authAuditPlugin } from './plugins/auth-audit.plugin';
import { authAccountGuardPlugin } from './plugins/auth-account-guard.plugin';
import { authPasswordPlugin } from './plugins/auth-password.plugin';
import { publicEmailResponsePlugin } from './plugins/auth-public-email.plugin';
import { authUserStatusPlugin } from './plugins/auth-user-status.plugin';
import { createCustomSessionPlugin } from './plugin-wrappers/custom-session.wrapper';
import { createEmailOtpPlugin } from './plugin-wrappers/email-otp.wrapper';
import { createPhoneNumberPlugin } from './plugin-wrappers/phone-number.wrapper';

type SendVerificationEmailOptions = Parameters<
  NonNullable<
    NonNullable<BetterAuthOptions['emailVerification']>['sendVerificationEmail']
  >
>[0];
type SendVerificationEmailRequest = Parameters<
  NonNullable<
    NonNullable<BetterAuthOptions['emailVerification']>['sendVerificationEmail']
  >
>[1];

@Injectable()
export class AuthServerFactory {
  private readonly authServer: BetterAuthInstance<any>;

  constructor(
    private readonly cacheService: CacheService,
    private readonly mailService: MailService,
    private readonly smsService: SmsService,
    private readonly eventEmitter: EventEmitter2,
    private readonly auditLogService: AuditLogService,
  ) {
    this.authServer = this.createAuthServer();
  }

  private createAuthServer(): BetterAuthInstance<any> {
    const baseURL = process.env.BETTER_AUTH_URL ?? process.env.AUTH_URL;
    const defaultEmailDomain = process.env.AUTH_PHONE_EMAIL_DOMAIN;
    if (!defaultEmailDomain) {
      throw new Error(
        'Missing required environment variable: AUTH_PHONE_EMAIL_DOMAIN',
      );
    }
    const trustedOrigins = (process.env.TRUSTED_ORIGINS ?? '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

    return betterAuth({
      ...(baseURL ? { baseURL } : {}),
      ...(trustedOrigins.length ? { trustedOrigins } : {}),
      database: new Pool({
        connectionString: process.env.DATABASE_URL ?? '',
      }),
      secondaryStorage: createAuthSecondaryStorage(this.cacheService),
      emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
        minPasswordLength: 8,
        maxPasswordLength: 128,
        sendResetPassword: async (
          { user, url }: SendVerificationEmailOptions,
          request: SendVerificationEmailRequest,
        ) => {
          const locale = request?.headers?.get('x-locale') ?? 'en-US';
          await this.mailService.send(
            createResetPasswordMailTemplate(user.email, url, locale),
          );
        },
      },
      advanced: {
        database: {
          generateId: () => uuidv7(),
        },
      },
      rateLimit: {
        enabled: process.env.NODE_ENV !== 'test',
        customRules: {
          '/send-verification-email': {
            window: 60,
            max: 1,
          },
        },
      },
      account: {
        accountLinking: {
          allowUnlinkingAll: true,
        },
      },
      socialProviders: buildSocialProviders(),
      user: {
        changeEmail: {
          enabled: true,
        },
      },
      emailVerification: {
        autoSignInAfterVerification: true,
        sendOnSignUp: true,
      },
      plugins: [
        authAuditPlugin(this.auditLogService, this.eventEmitter),
        authAccountGuardPlugin(),
        authPasswordPlugin(),
        authUserStatusPlugin(),
        publicEmailResponsePlugin(),
        createEmailOtpPlugin(this.mailService),
        createCustomSessionPlugin(),
        createPhoneNumberPlugin(this.smsService, defaultEmailDomain),
      ],
    });
  }

  getAuthServer(): BetterAuthInstance<any> {
    return this.authServer;
  }
}
