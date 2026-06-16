export type MenuItem = {
  id: string;
  code: string;
  name: string;
  parentId: string | null;
  description?: string;
  openTarget?: 'self' | 'blank';
  icon?: string;
  sortOrder: number;
  path?: string;
  isSystem: boolean;
  isActive: boolean;
  permissionId?: string;
  permission?: string;
  children?: MenuItem[];
};
