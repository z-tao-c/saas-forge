import type { UserRoleDto } from '../../user';

export type UserAccessSnapshotResponseDto = {
  userId: string;
  name?: string;
  email?: string;
  image?: string;
  phoneNumber?: string;
  isSuperAdmin: boolean;
  maxRoleRank: number;
  roles: UserRoleDto[];
  permissions: string[];
};
