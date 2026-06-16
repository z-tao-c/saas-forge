export type SortDirectionDto = 'asc' | 'desc';

export type SortRuleDto<TSortField extends string = string> = {
  field: TSortField;
  direction: SortDirectionDto;
};

export type PaginationRequestDto<
  TQuery extends Record<string, unknown> = Record<string, unknown>,
  TSortField extends string = string,
> = {
  page?: number | undefined;
  pageSize?: number | undefined;
  keyword?: string | undefined;
  sortBy?: TSortField | undefined;
  sortDirection?: SortDirectionDto | undefined;
  sort?: SortRuleDto<TSortField>[] | undefined;
  query?: TQuery | undefined;
};

export type PaginationQueryRequestDto<TSortField extends string = string> =
  Pick<
    PaginationRequestDto<Record<string, never>, TSortField>,
    'page' | 'pageSize' | 'keyword' | 'sortBy' | 'sortDirection'
  >;

export type ParsedPaginationQueryRequestDto<
  TRequest extends PaginationQueryRequestDto,
> = Omit<TRequest, 'page' | 'pageSize'> & {
  page: number;
  pageSize: number;
};

export type PaginationMetaDto = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
};

export type PaginatedResponseDto<
  TItem,
  TExtra extends object = object,
> = {
  items: TItem[];
} & PaginationMetaDto &
  TExtra;

export function createPaginationMeta(
  total: number,
  page: number,
  pageSize: number,
): PaginationMetaDto {
  const normalizedTotal = Math.max(0, total);
  const normalizedPage = Math.max(1, page);
  const normalizedPageSize = Math.max(1, pageSize);
  const totalPages = Math.max(
    1,
    Math.ceil(normalizedTotal / normalizedPageSize),
  );

  return {
    total: normalizedTotal,
    page: normalizedPage,
    pageSize: normalizedPageSize,
    totalPages,
    hasPreviousPage: normalizedPage > 1,
    hasNextPage: normalizedPage < totalPages,
  };
}
