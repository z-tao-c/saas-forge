import { isPhoneNumber } from '@saas-forge/contracts';
import { phoneNumber } from 'better-auth/plugins';
import type { SmsService } from '../../notification/sms/sms.service';

export function createPhoneNumberPlugin(
  smsService: SmsService,
  defaultEmailDomain: string,
) {
  return phoneNumber({
    otpLength: Number(process.env.BETTER_AUTH_SMS_OTP_LENGTH ?? 6),
    expiresIn: Number(process.env.BETTER_AUTH_SMS_OTP_EXPIRES_IN ?? 300),
    allowedAttempts: Number(
      process.env.BETTER_AUTH_SMS_OTP_ALLOWED_ATTEMPTS ?? 3,
    ),
    requireVerification: true,
    phoneNumberValidator: async (phoneNumberValue) =>
      isPhoneNumber(phoneNumberValue),
    sendOTP: ({ phoneNumber: targetPhoneNumber, code }) => {
      void smsService.send({
        phoneNumber: targetPhoneNumber,
        code,
        template: 'login',
      });
    },
    sendPasswordResetOTP: ({ phoneNumber: targetPhoneNumber, code }) => {
      void smsService.send({
        phoneNumber: targetPhoneNumber,
        code,
        template: 'password-reset',
      });
    },
    signUpOnVerification: {
      getTempEmail: (phoneNumberValue) =>
        `${phoneNumberValue.replace(/[^\d+]/g, '')}@${defaultEmailDomain}`,
      getTempName: (phoneNumberValue) => phoneNumberValue,
    },
  });
}
