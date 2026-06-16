import type { Provider } from '../_types/auth';

export const AUTH_ACTIONS = {
  emailSignIn: 'email-sign-in',
  emailVerification: 'email-verification',
  emailVerifyOtp: 'email-verify-otp',
  emailSignUp: 'email-sign-up',
  phoneSendOtp: 'phone-send-otp',
  phoneVerify: 'phone-verify',
  forgotEmail: 'forgot-email',
  forgotPhoneSendOtp: 'forgot-phone-send-otp',
  forgotPhoneReset: 'forgot-phone-reset',
  emailResetPassword: 'email-reset-password',
  social: (provider: Provider) => `social-${provider}`,
} as const;
