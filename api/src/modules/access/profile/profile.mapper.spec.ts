import { buildUserProfile } from './profile.mapper';

describe('buildUserProfile', () => {
  const originalPhoneEmailDomain = process.env.AUTH_PHONE_EMAIL_DOMAIN;

  beforeEach(() => {
    process.env.AUTH_PHONE_EMAIL_DOMAIN = 'phone.local';
  });

  afterAll(() => {
    process.env.AUTH_PHONE_EMAIL_DOMAIN = originalPhoneEmailDomain;
  });

  it('hides temporary phone registration email values', () => {
    const profile = buildUserProfile({
      id: 'user-1',
      name: 'Phone User',
      email: '+85260001000@phone.local',
      emailVerified: false,
      image: null,
      phoneNumber: '+85260001000',
      phoneNumberVerified: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    });

    expect(profile.email).toBe('');
  });

  it('keeps real email values', () => {
    const profile = buildUserProfile({
      id: 'user-1',
      name: 'Email User',
      email: 'email.user@example.com',
      emailVerified: true,
      image: null,
      phoneNumber: null,
      phoneNumberVerified: false,
      createdAt: '2026-01-01T00:00:00.000Z',
    });

    expect(profile.email).toBe('email.user@example.com');
  });
});
