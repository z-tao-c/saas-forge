export type UserStatusDto = 'active' | 'locked' | 'disabled';

export type UserListRoleDto = {
  id: string;
  name: string;
  code: string;
  rank: number;
  type: string;
  isSystem: boolean;
};

export type UserListItemDto = {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string | null | undefined;
  image?: string | null | undefined;
  status: UserStatusDto;
  lockedUntil?: string | null | undefined;
  roles: UserListRoleDto[];
  maxRoleRank: number;
  createdAt: string;
  updatedAt: string;
};

export type UserStatusUpdateResultDto = {
  user: UserListItemDto;
  changed: boolean;
};

export type UserStatusBatchUpdateResultDto = {
  users: UserListItemDto[];
  changedCount: number;
};
