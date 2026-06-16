import type { SendMailOptions } from '../mail.type';

type MailLocale = keyof typeof messages;

export const createResetPasswordMailTemplate = (
  to: string,
  url: string,
  locale?: string,
): SendMailOptions => {
  const message = getMessage(locale);

  return {
    to,
    subject: message.subject,
    text: message.text(url),
    html: renderResetPasswordMailHtml({
      url,
      title: message.title,
      description: message.description,
      buttonText: message.buttonText,
      fallbackText: message.fallbackText,
      ignoreText: message.ignoreText,
      warningText: message.warningText,
    }),
  };
};

function getMessage(locale?: string) {
  return messages[locale as MailLocale] ?? messages['en-US'];
}

function renderResetPasswordMailHtml(options: {
  url: string;
  title: string;
  description: string;
  buttonText: string;
  fallbackText: string;
  ignoreText: string;
  warningText: string;
}) {
  const {
    url,
    title,
    description,
    buttonText,
    fallbackText,
    ignoreText,
    warningText,
  } = options;

  return `
    <div style="margin:0;padding:0;background:#f6f7fb;font-family:Arial,Helvetica,sans-serif;">
      <div style="max-width:560px;margin:0 auto;padding:40px 20px;">
        <div style="background:#ffffff;border-radius:20px;padding:32px;border:1px solid #e5e7eb;box-shadow:0 20px 50px rgba(15,23,42,0.08);">

          <div style="font-size:22px;font-weight:700;color:#111827;margin-bottom:12px;">
            ${title}
          </div>

          <div style="font-size:15px;line-height:1.7;color:#4b5563;margin-bottom:28px;">
            ${description}
          </div>

          <a
            href="${url}"
            style="display:inline-block;background:linear-gradient(90deg,#ef4444,#f97316);color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;padding:14px 22px;border-radius:14px;"
          >
            ${buttonText}
          </a>

          <div style="margin-top:24px;padding:14px 16px;border-radius:14px;background:#fff7ed;border:1px solid #fdba74;font-size:13px;line-height:1.7;color:#9a3412;">
            ${warningText}
          </div>

          <div style="font-size:13px;line-height:1.6;color:#6b7280;margin-top:28px;">
            ${fallbackText}
          </div>

          <div style="word-break:break-all;font-size:12px;line-height:1.6;color:#2563eb;margin-top:8px;">
            ${url}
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
    subject: 'Reset your password',
    title: 'Reset your password',
    description:
      'We received a request to reset your password for your <strong>SaaS Forge</strong> account.',
    buttonText: 'Reset password',
    fallbackText:
      'If the button does not work, copy and paste this link into your browser:',
    warningText:
      'This password reset link will expire soon for security reasons.',
    ignoreText:
      'If you did not request a password reset, you can safely ignore this email.',
    text: (url: string) => `Reset your password: ${url}`,
  },

  'zh-CN': {
    subject: '重置你的密码',
    title: '重置你的密码',
    description:
      '我们收到了重置 <strong>SaaS Forge</strong> 账号密码的请求。',
    buttonText: '重置密码',
    fallbackText: '如果按钮无法点击，请复制以下链接到浏览器打开：',
    warningText: '出于安全考虑，此密码重置链接将在短时间后失效。',
    ignoreText: '如果这不是你的操作，你可以安全地忽略此邮件。',
    text: (url: string) => `重置你的密码：${url}`,
  },
} as const;