import { z } from 'zod';
import type { PaginationQueryRequestDto } from '../../../shared';
import { createPaginationRequestSchema } from '../../../shared';
import { idSchema } from '../../../shared';

export const permissionSortFieldSchema = z.enum([
  'category',
  'code',
  'name',
  'createdAt',
  'updatedAt',
]);

export type PermissionSortField = z.infer<typeof permissionSortFieldSchema>;

export const queryPermissionsSchema = createPaginationRequestSchema({
  defaultPageSize: 20,
  maxPageSize: 100,
  sortFieldSchema: permissionSortFieldSchema,
}).extend({
  category: z.string().trim().max(100).optional(),
});

export const replaceRolePermissionsSchema = z.object({
  permissionIds: z.array(idSchema).max(1000),
});

export type QueryPermissionsRequest =
  PaginationQueryRequestDto<PermissionSortField> & {
    category?: string | undefined;
  };
export type ReplaceRolePermissionsRequest = z.infer<
  typeof replaceRolePermissionsSchema
>;
