import {
    hashEmail,
    hashPhoneNumber,
    maskEmail,
    maskPhoneNumber,
} from './sensitive-utils';

describe('sensitive-utils', () => {
    describe('maskPhoneNumber', () => {
        it('masks phone numbers while preserving enough context for support', () => {
            expect(maskPhoneNumber('13812345678')).toBe('138****5678');
            expect(maskPhoneNumber('+86 138-1234-5678')).toBe('+86****5678');
        });
    });

    describe('maskEmail', () => {
        it('masks the local part and normalizes casing', () => {
            expect(maskEmail('User.Name@Example.COM')).toBe('u***e@example.com');
            expect(maskEmail('a@example.com')).toBe('*@example.com');
        });
    });

    describe('hash helpers', () => {
        it('returns stable hashes for normalized email values', () => {
            expect(hashEmail('User.Name@Example.COM')).toBe(hashEmail(' user.name@example.com '));
        });

        it('returns stable hashes for normalized phone values', () => {
            expect(hashPhoneNumber('+86 138-1234-5678')).toBe(hashPhoneNumber('+8613812345678'));
        });
    });
});
