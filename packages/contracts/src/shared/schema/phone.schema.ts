import { z } from 'zod';

export const phoneNumberPattern = /^\+?[1-9]\d{6,14}$/;

export const phoneNumberSchema = z.string().trim().regex(phoneNumberPattern);

export function isPhoneNumber(value: string) {
  return phoneNumberPattern.test(value);
}
