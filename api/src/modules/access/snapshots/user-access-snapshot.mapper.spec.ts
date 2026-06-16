import { buildUserAccessSnapshot } from './user-access-snapshot.mapper';

describe('buildUserAccessSnapshot', () => {
  const originalPhoneEmailDomain = process.env.AUTH_PHONE_EMAIL_DOMAIN;

  beforeEach(() => {
    process.env.AUTH_PHONE_EMAIL_DOMAIN = 'phone.local';
  });

  afterAll(() => {
    process.env.AUTH_PHONE_EMAIL_DOMAIN = originalPhoneEmailDomain;
  });

  it('hides temporary phone registration email values', () => {
    const snapshot = buildUserAccessSnapshot(
      'user-1',
      {
        name: 'Phone User',
        email: '+85260001000@phone.local',
        phoneNumber: '+85260001000',
        image: null,
      },
      [],
    );

    expect(snapshot.email).toBe('');
  });

  it('keeps real email values', () => {
    const snapshot = buildUserAccessSnapshot(
      'user-1',
      {
        name: 'Email User',
        email: 'email.user@example.com',
        phoneNumber: null,
        image: null,
      },
      [],
    );

    expect(snapshot.email).toBe('email.user@example.com');
  });
});
