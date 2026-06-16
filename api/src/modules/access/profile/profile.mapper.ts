import type { ProfileResponseDto } from '@saas-forge/contracts/access/profile';
import { toPublicEmail } from '../../../common/utils/user-util';

type UserProfileRow =
  | {
      id: string;
      name: string | null;
      email: string | null;
      emailVerified: boolean | null;
      image: string | null;
      phoneNumber: string | null;
      phoneNumberVerified: boolean | null;
      createdAt: string;
    }
  | undefined;

type UserProfileRoleRow = {
  roleId: string;
  roleName: string;
  roleRank: number;
};

type UserProfileAccountRow = {
  providerId: string;
  password: string | null;
};

export function buildUserProfile(
  row: UserProfileRow,
  roleRows: UserProfileRoleRow[] = [],
  accountRows: UserProfileAccountRow[] = [],
  configuredSocialProviderIds: string[] = [],
  lastLoginAt?: string,
  permissionCount = 0,
): ProfileResponseDto {
  const socialProviders = Object.fromEntries(
    configuredSocialProviderIds.map((providerId) => [providerId, false]),
  );
  let hasPassword = false;

  for (const account of accountRows) {
    if (account.providerId === 'credential') {
      hasPassword = !!account.password;
      continue;
    }

    socialProviders[account.providerId] = true;
  }

  const email = toPublicEmail(row?.email);

  return {
    id: row?.id ?? '',
    name: row?.name ?? '',
    email,
    emailVerified: Boolean(email && row?.emailVerified),
    image: row?.image ?? '',
    phoneNumber: row?.phoneNumber ?? '',
    phoneNumberVerified: Boolean(row?.phoneNumberVerified),
    createdAt: row?.createdAt ?? '',
    ...(lastLoginAt ? { lastLoginAt } : {}),
    roles: roleRows
      .map((role) => ({
        id: role.roleId,
        name: role.roleName,
        rank: role.roleRank,
      }))
      .sort((left, right) => right.rank - left.rank),
    maxRoleRank: Math.max(0, ...roleRows.map((role) => role.roleRank)),
    permissionCount,
    hasPassword,
    socialProviders,
  };
}
