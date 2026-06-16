export type RoleTreeNodeDto = {
  id: string;
  name: string;
  code: string;
  parentId?: string | undefined;
  children?: RoleTreeNodeDto[] | undefined;
  rank: number;
  sortOrder: number;
  description?: string | undefined;
  type: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
};
