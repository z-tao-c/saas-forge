import type { SendMailOptions } from '../mail.type';

type MailLocale = keyof typeof messages;

export const createVerificationMailTemplate = (
  to: string,
  url: string,
  locale?: string,
): SendMailOptions => {
  const message = getMessage(locale);

  return {
    to,
    subject: message.subject,
    text: message.text(url),
    html: renderVerificationMailHtml({
      url,
      title: message.title,
      description: message.description,
      buttonText: message.buttonText,
      fallbackText: message.fallbackText,
      ignoreText: message.ignoreText,
    }),
  };
};

function getMessage(locale?: string) {
  return messages[locale as MailLocale] ?? messages['en-US'];
}

function renderVerificationMailHtml(options: {
  url: string;
  title: string;
  description: string;
  buttonText: string;
  fallbackText: string;
  ignoreText: string;
}) {
  const { url, title, description, buttonText, fallbackText, ignoreText } =
    options;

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
            style="display:inline-block;background:linear-gradient(90deg,#8b5cf6,#3b82f6);color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;padding:14px 22px;border-radius:14px;"
          >
            ${buttonText}
          </a>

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
    subject: 'Verify your email address',
    title: 'Verify your email',
    description:
      'Thanks for signing up for <strong>SaaS Forge</strong>. Please confirm your email address to activate your account.',
    buttonText: 'Verify email',
    fallbackText:
      'If the button does not work, copy and paste this link into your browser:',
    ignoreText:
      'If you did not create this account, you can safely ignore this email.',
    text: (url: string) => `Click the link to verify your email: ${url}`,
  },

  'zh-CN': {
    subject: '验证你的邮箱地址',
    title: '验证你的邮箱',
    description:
      '感谢注册 <strong>SaaS Forge</strong>，请验证你的邮箱地址以激活账号。',
    buttonText: '验证邮箱',
    fallbackText: '如果按钮无法点击，请复制以下链接到浏览器打开：',
    ignoreText: '如果这不是你的操作，你可以安全地忽略此邮件。',
    text: (url: string) => `点击链接验证你的邮箱：${url}`,
  },
} as const;