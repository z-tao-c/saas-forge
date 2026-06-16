import { createHash } from 'node:crypto';

export function maskPhoneNumber(phoneNumber: unknown): string {
    const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);

    if (!normalizedPhoneNumber) {
        return '';
    }

    if (normalizedPhoneNumber.length <= 4) {
        return '*'.repeat(normalizedPhoneNumber.length);
    }

    if (normalizedPhoneNumber.length <= 7) {
        return `${normalizedPhoneNumber.slice(0, 1)}****${normalizedPhoneNumber.slice(-2)}`;
    }

    return `${normalizedPhoneNumber.slice(0, 3)}****${normalizedPhoneNumber.slice(-4)}`;
}

export function maskEmail(email: unknown): string {
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
        return '';
    }

    const [localPart, domain] = normalizedEmail.split('@');

    if (!localPart || !domain) {
        return maskGenericValue(normalizedEmail);
    }

    const maskedLocalPart =
        localPart.length === 1
            ? '*'
            : `${localPart.slice(0, 1)}***${localPart.length > 2 ? localPart.slice(-1) : ''}`;

    return `${maskedLocalPart}@${domain}`;
}

export function hashSensitiveValue(value: unknown): string {
    const normalizedValue = normalizeSensitiveValue(value);

    if (!normalizedValue) {
        return '';
    }

    return createHash('sha256').update(normalizedValue).digest('hex');
}

export function hashPhoneNumber(phoneNumber: unknown): string {
    return hashSensitiveValue(normalizePhoneNumber(phoneNumber));
}

export function hashEmail(email: unknown): string {
    return hashSensitiveValue(normalizeEmail(email));
}

function normalizeSensitiveValue(value: unknown): string {
    if (value === null || value === undefined) {
        return '';
    }

    return String(value).trim().toLowerCase();
}

function normalizeEmail(email: unknown): string {
    return normalizeSensitiveValue(email);
}

function normalizePhoneNumber(phoneNumber: unknown): string {
    const normalizedValue = normalizeSensitiveValue(phoneNumber);

    if (!normalizedValue) {
        return '';
    }

    return normalizedValue.replace(/(?!^\+)[^\d]/g, '');
}

function maskGenericValue(value: string): string {
    if (value.length <= 2) {
        return '*'.repeat(value.length);
    }

    return `${value.slice(0, 1)}***${value.slice(-1)}`;
}
