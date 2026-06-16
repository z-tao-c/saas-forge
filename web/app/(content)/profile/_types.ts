export type ProfilePageData = {
  profile: {
    avatar: string | undefined;
    email: string;
    emailVerified: boolean;
    highestRole: string;
    joinedAt: string;
    name: string;
    phoneNumber: string | undefined;
    roles: string[];
  };
  security: {
    email: string;
    emailBound: boolean;
    emailVerified: boolean;
    hasPassword: boolean;
    phoneNumber: string | undefined;
    phoneNumberVerified: boolean;
    providers: Array<{
      bound: boolean;
      id: 'google' | 'github';
      name: string;
    }>;
  };
  access: {
    highestRank: number;
    lastLoginAt: string;
    permissionCount: number;
    roleCount: number;
  };
};

export type ProfileT = (
  key: string,
  params?: Record<string, unknown>,
  fallback?: string,
) => string;
