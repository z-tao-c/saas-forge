export function isTempPhoneEmail(
    email?: string | null,
): boolean {
    return !!email && email.endsWith(process.env.AUTH_PHONE_EMAIL_DOMAIN!);
}

export function toPublicEmail(
    email?: string | null,
): string {
    if (!email) {
        return '';
    }
    return isTempPhoneEmail(email)
        ? ''
        : email;
}
