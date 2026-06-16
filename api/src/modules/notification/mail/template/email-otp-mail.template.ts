import type { SendMailOptions } from '../mail.type';

type MailLocale = keyof typeof messages;
type EmailOtpType =
  | 'sign-in'
  | 'email-verification'
  | 'forget-password'
  | 'change-email';

export const createEmailOtpMailTemplate = (
  to: string,
  otp: string,
  type: EmailOtpType,
  locale?: string,
): SendMailOptions => {
  const message = getMessage(locale);
  const purpose = message.purpose[type];

  return {
    to,
    subject: purpose.subject,
    text: message.text(otp, purpose.description),
    html: renderEmailOtpMailHtml({
      otp,
      title: purpose.title,
      description: purpose.description,
      expiresText: message.expiresText,
      ignoreText: message.ignoreText,
    }),
  };
};

function getMessage(locale?: string) {
  return messages[locale as MailLocale] ?? messages['en-US'];
}

function renderEmailOtpMailHtml(options: {
  otp: string;
  title: string;
  description: string;
  expiresText: string;
  ignoreText: string;
}) {
  const { otp, title, description, expiresText, ignoreText } = options;

  return `
    <div style="margin:0;padding:0;background:#f6f7fb;font-family:Arial,Helvetica,sans-serif;">
      <div style="max-width:560px;margin:0 auto;padding:40px 20px;">
        <div style="background:#ffffff;border-radius:20px;padding:32px;border:1px solid #e5e7eb;box-shadow:0 20px 50px rgba(15,23,42,0.08);">
          <div style="font-size:22px;font-weight:700;color:#111827;margin-bottom:12px;">
            ${title}
          </div>

          <div style="font-size:15px;line-height:1.7;color:#4b5563;margin-bottom:24px;">
            ${description}
          </div>

          <div style="letter-spacing:8px;font-size:34px;font-weight:800;color:#111827;background:#f3f4f6;border-radius:16px;padding:18px 20px;text-align:center;">
            ${otp}
          </div>

          <div style="font-size:13px;line-height:1.6;color:#6b7280;margin-top:18px;">
            ${expiresText}
          </div>

          <div style="height:1px;background:#e5e7eb;margin:28px 0;"></div>

          <div style="font-size:12px;line-height:1.6;color:#9ca3af;">
            ${ignoreText}
          </div>
        </div>
      </div>
    </div>
  `;
}

const messages = {
  'en-US': {
    expiresText: 'This code expires in 5 minutes.',
    ignoreText:
      'If you did not request this code, you can safely ignore this email.',
    text: (otp: string, description: string) =>
      `${description}\n\nVerification code: ${otp}\n\nThis code expires in 5 minutes.`,
    purpose: {
      'sign-in': {
        subject: 'Your sign-in code',
        title: 'Sign in with this code',
        description: 'Use this one-time code to sign in to SaaS Forge.',
      },
      'email-verification': {
        subject: 'Verify your email address',
        title: 'Verify your email',
        description:
          'Use this one-time code to verify your email address for SaaS Forge.',
      },
      'forget-password': {
        subject: 'Your password reset code',
        title: 'Reset your password',
        description:
          'Use this one-time code to continue resetting your SaaS Forge password.',
      },
      'change-email': {
        subject: 'Confirm your new email address',
        title: 'Confirm your new email',
        description:
          'Use this one-time code to confirm your new email address for SaaS Forge.',
      },
    },
  },

  'zh-CN': {
    expiresText: '验证码将在 5 分钟后过期。',
    ignoreText: '如果这不是你的操作，可以安全忽略这封邮件。',
    text: (otp: string, description: string) =>
      `${description}\n\n验证码：${otp}\n\n验证码将在 5 分钟后过期。`,
    purpose: {
      'sign-in': {
        subject: '你的登录验证码',
        title: '使用验证码登录',
        description: '使用这个一次性验证码登录 SaaS Forge。',
      },
      'email-verification': {
        subject: '验证你的邮箱地址',
        title: '验证你的邮箱',
        description: '使用这个一次性验证码验证你的 SaaS Forge 邮箱地址。',
      },
      'forget-password': {
        subject: '你的密码重置验证码',
        title: '重置你的密码',
        description: '使用这个一次性验证码继续重置你的 SaaS Forge 密码。',
      },
      'change-email': {
        subject: '确认你的新邮箱地址',
        title: '确认你的新邮箱',
        description: '使用这个一次性验证码确认你的 SaaS Forge 新邮箱地址。',
      },
    },
  },
} as const;
