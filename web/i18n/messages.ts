import enAuth from './locales/en-US/access/auth.json';
import enPermission from './locales/en-US/access/permission.json';
import enProfile from './locales/en-US/access/profile.json';
import enRole from './locales/en-US/access/role.json';
import enUser from './locales/en-US/access/user.json';
import enCommon from './locales/en-US/common.json';
import enDemoDashboard from './locales/en-US/demo/dashboard.json';
import enDemoLogin from './locales/en-US/demo/login.json';
import enError from './locales/en-US/error.json';
import enAudit from './locales/en-US/system/audit.json';
import enMenu from './locales/en-US/system/menu.json';
import enValidation from './locales/en-US/validation.json';
import zhAuth from './locales/zh-CN/access/auth.json';
import zhPermission from './locales/zh-CN/access/permission.json';
import zhProfile from './locales/zh-CN/access/profile.json';
import zhRole from './locales/zh-CN/access/role.json';
import zhUser from './locales/zh-CN/access/user.json';
import zhCommon from './locales/zh-CN/common.json';
import zhDemoDashboard from './locales/zh-CN/demo/dashboard.json';
import zhDemoLogin from './locales/zh-CN/demo/login.json';
import zhError from './locales/zh-CN/error.json';
import zhAudit from './locales/zh-CN/system/audit.json';
import zhMenu from './locales/zh-CN/system/menu.json';
import zhValidation from './locales/zh-CN/validation.json';
import type { Locale } from './config';

export type IntlMessages = Record<string, unknown>;

const localeMessages: Record<Locale, IntlMessages> = {
  'en-US': buildMessages(
    enCommon,
    enError,
    enValidation,
    enAuth,
    enUser,
    enProfile,
    enRole,
    enPermission,
    enAudit,
    enMenu,
    enDemoLogin,
    enDemoDashboard,
  ),
  'zh-CN': buildMessages(
    zhCommon,
    zhError,
    zhValidation,
    zhAuth,
    zhUser,
    zhProfile,
    zhRole,
    zhPermission,
    zhAudit,
    zhMenu,
    zhDemoLogin,
    zhDemoDashboard,
  ),
};

export function getMessages(locale: Locale) {
  return localeMessages[locale];
}

function buildMessages(...messageFiles: IntlMessages[]) {
  const messages: IntlMessages = {};

  for (const messageFile of messageFiles) {
    mergeMessages(messages, messageFile);
  }

  return messages;
}

function mergeMessages(target: IntlMessages, source: IntlMessages) {
  for (const [key, value] of Object.entries(source)) {
    const current = target[key];

    if (isPlainObject(current) && isPlainObject(value)) {
      mergeMessages(current, value);
    } else {
      target[key] = value;
    }
  }
}

function isPlainObject(value: unknown): value is IntlMessages {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
