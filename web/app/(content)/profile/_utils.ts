import type { ProfileResponseDto } from '@saas-forge/contracts/access/profile';
import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import type { ProfilePageData, ProfileT } from './_types';

export function buildProfilePageData(
  profile: ProfileResponseDto,
  accessSnapshot: UserAccessSnapshotResponseDto | undefined,
  t: ProfileT,
): ProfilePageData {
  const profileRoles = profile.roles.length
    ? profile.roles
    : (accessSnapshot?.roles ?? []).map((role) => ({
        id: role.roleId,
        name: role.name,
        rank: role.rank,
      }));
  const highestRole = [...profileRoles].sort(
    (left, right) => right.rank - left.rank,
  )[0];
  const socialProviders = profile.socialProviders ?? {};
  const emailBound = Boolean(profile.email);

  return {
    profile: {
      avatar: profile.image,
      email: profile.email || t('profilePage.emailNotSet'),
      emailVerified: profile.emailVerified,
      highestRole: highestRole?.name ?? t('profilePage.noRole'),
      joinedAt: formatDateTime(profile.createdAt),
      name: profile.name || t('profilePage.unnamedUser'),
      phoneNumber: profile.phoneNumber || undefined,
      roles: profileRoles.map((role: { name: string }) => role.name),
    },
    security: {
      email: profile.email || t('profilePage.emailNotSet'),
      emailBound,
      emailVerified: profile.emailVerified,
      hasPassword: profile.hasPassword,
      phoneNumber: profile.phoneNumber || undefined,
      phoneNumberVerified: profile.phoneNumberVerified,
      providers: [
        {
          id: 'google',
          name: 'Google',
          bound: Boolean(socialProviders.google),
        },
        {
          id: 'github',
          name: 'GitHub',
          bound: Boolean(socialProviders.github),
        },
      ],
    },
    access: {
      highestRank: accessSnapshot?.maxRoleRank ?? profile.maxRoleRank,
      lastLoginAt: formatDateTime(profile.lastLoginAt),
      permissionCount: profile.permissionCount,
      roleCount: accessSnapshot?.roles.length ?? profileRoles.length,
    },
  };
}

function formatDateTime(value?: string) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day} ${hour}:${minute}`;
}
