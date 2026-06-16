import type { SmtpConfig } from './smtp.type';

export const loadSmtpConfig = (): SmtpConfig => ({
    host: process.env.SMTP_HOST ?? 'localhost',

    port: process.env.SMTP_PORT ? Number.parseInt(process.env.SMTP_PORT, 10) : 1025,

    secure: process.env.SMTP_SECURE?.trim()?.toLowerCase() === 'true',

    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,

    defaultFrom: process.env.SMTP_DEFAULT_FROM ?? 'SaaS Forge <noreply@saas-forge.local>',
});