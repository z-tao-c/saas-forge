export type RoleListItemDto = {
  id: string;
  name: string;
  code: string;
  rank: number;
  description?: string | null | undefined;
  type: string;
  isSystem: boolean;
};
