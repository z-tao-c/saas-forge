export type Mode = 'sign-in' | 'sign-up' | 'forgot';
export type ActiveMode = Mode | 'reset';
export type AuthMethod = 'email' | 'phone';
export type Provider = 'google' | 'github';

export type EmailSignInValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export type EmailSignUpValues = {
  name: string;
  email: string;
  password: string;
};

export type PhoneSignInValues = {
  phoneNumber: string;
  code: string;
};

export type ForgotEmailValues = {
  email: string;
};

export type ForgotPhoneValues = {
  phoneNumber: string;
  otp: string;
  newPassword: string;
};

export type ResetPasswordValues = {
  newPassword: string;
  confirmPassword: string;
};
