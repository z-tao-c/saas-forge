import { z } from 'zod';

export const sortDirectionSchema = z.enum(['asc', 'desc']);

export function createSortRuleSchema<TSortField extends string>(
  sortFieldSchema: z.ZodType<TSortField>,
) {
  return z.object({
    field: sortFieldSchema,
    direction: sortDirectionSchema.default('asc'),
  });
}

export function createPaginationRequestSchema<
  TQuerySchema extends z.ZodType<Record<string, unknown>>,
  TSortField extends string,
>(options?: {
  defaultPageSize?: number | undefined;
  maxPageSize?: number | undefined;
  querySchema?: TQuerySchema | undefined;
  sortFieldSchema?: z.ZodType<TSortField> | undefined;
}) {
  const defaultPageSize = options?.defaultPageSize ?? 10;
  const maxPageSize = options?.maxPageSize ?? 100;
  const baseShape = {
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce
      .number()
      .int()
      .min(1)
      .max(maxPageSize)
      .default(defaultPageSize),
    keyword: z.string().trim().max(100).optional(),
    sortDirection: sortDirectionSchema.default('asc'),
  };
  const sortableShape = options?.sortFieldSchema
    ? {
        ...baseShape,
        sortBy: options.sortFieldSchema.optional(),
      }
    : baseShape;

  if (options?.querySchema) {
    return z.object({
      ...sortableShape,
      query: options.querySchema.optional(),
    });
  }

  return z.object(sortableShape);
}

export const paginationRequestSchema = createPaginationRequestSchema();
