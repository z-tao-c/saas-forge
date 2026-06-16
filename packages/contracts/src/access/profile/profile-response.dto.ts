export type ProfileResponseDto = {
  id: string;
  name: string;
  email?: string;
  emailVerified: boolean;
  image?: string;
  phoneNumber?: string;
  phoneNumberVerified: boolean;
  createdAt: string;
  lastLoginAt?: string;
  roles: ProfileRoleItem[];
  maxRoleRank: number;
  permissionCount: number;
  hasPassword: boolean;
  socialProviders: Record<string, boolean>;
};

export type ProfileRoleItem = {
  id: string;
  name: string;
  rank: number;
};
