export const AUTH_CONSTANTS = {
  SIGN_UP_START_PATH: '/sign-up',
  SIGN_IN_START_PATH: '/sign-in',
} as const;

export const APP_CONSTANTS = {
  AUTH: AUTH_CONSTANTS,
} as const;

export default APP_CONSTANTS;
