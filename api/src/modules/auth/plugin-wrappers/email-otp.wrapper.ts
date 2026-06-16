import { emailOTP } from 'better-auth/plugins';
import type { MailService } from '../../notification/mail/mail.service';
import { createEmailOtpMailTemplate } from '../../notification/mail/template/email-otp-mail.template';

export function createEmailOtpPlugin(mailService: MailService) {
  return emailOTP({
    overrideDefaultEmailVerification: true,
    otpLength: Number(process.env.BETTER_AUTH_EMAIL_OTP_LENGTH ?? 6),
    expiresIn: Number(process.env.BETTER_AUTH_EMAIL_OTP_EXPIRES_IN ?? 300),
    allowedAttempts: Number(
      process.env.BETTER_AUTH_EMAIL_OTP_ALLOWED_ATTEMPTS ?? 3,
    ),
    storeOTP: 'hashed',
    changeEmail: {
      enabled: true,
    },
    rateLimit: {
      window: Number(process.env.BETTER_AUTH_EMAIL_OTP_RATE_LIMIT_WINDOW ?? 60),
      max: Number(process.env.BETTER_AUTH_EMAIL_OTP_RATE_LIMIT_MAX ?? 3),
    },
    sendVerificationOTP: async ({ email, otp, type }, ctx) => {
      const locale = ctx?.request?.headers?.get('x-locale') ?? 'en-US';
      await mailService.send(createEmailOtpMailTemplate(email, otp, type, locale));
    },
  });
}
