import { jest } from '@jest/globals';

type Mock<T extends (...args: never[]) => unknown> = ReturnType<
  typeof jest.fn<T>
>;

export type SelectBuilderResults = {
  limit?: unknown[];
  offset?: unknown[];
  orderBy?: unknown[];
  then?: unknown[];
  where?: unknown[];
};

export type SelectBuilder = {
  from: Mock<(table: unknown) => SelectBuilder>;
  innerJoin: Mock<() => SelectBuilder>;
  leftJoin: Mock<() => SelectBuilder>;
  where: Mock<(condition: unknown) => SelectBuilder | Promise<unknown[]>>;
  orderBy: Mock<() => SelectBuilder | Promise<unknown[]>>;
  limit: Mock<(value?: unknown) => SelectBuilder | Promise<unknown[]>>;
  offset: Mock<(value?: unknown) => SelectBuilder | Promise<unknown[]>>;
  then: Mock<(resolve: (value: unknown[]) => unknown) => Promise<unknown>>;
};

export type QueryShape = {
  kind: 'select' | 'selectDistinct';
  selection: unknown;
  from?: unknown;
  where?: unknown;
  orderBy: unknown[];
  limit?: unknown;
  offset?: unknown;
};

export type QueryRoute = {
  name?: string;
  match: (query: QueryShape) => boolean;
  result: unknown[];
};

export function createSelectBuilder(
  results: SelectBuilderResults = {},
): SelectBuilder {
  const builder = {} as SelectBuilder;

  Object.assign(builder, {
    from: jest.fn(() => builder),
    innerJoin: jest.fn(() => builder),
    leftJoin: jest.fn(() => builder),
    where: jest.fn(() =>
      results.where !== undefined ? Promise.resolve(results.where) : builder,
    ),
    orderBy: jest.fn(() =>
      results.orderBy !== undefined ? Promise.resolve(results.orderBy) : builder,
    ),
    limit: jest.fn(() =>
      results.limit !== undefined ? Promise.resolve(results.limit) : builder,
    ),
    offset: jest.fn(() => Promise.resolve(results.offset ?? [])),
    then: jest.fn((resolve: (value: unknown[]) => unknown) =>
      Promise.resolve(resolve(results.then ?? [])),
    ),
  });

  return builder;
}

export function createDbMock(selectBuilders: SelectBuilder[]) {
  const queue = [...selectBuilders];

  const nextBuilder = (queryName: string) => {
    const builder = queue.shift();
    if (!builder) {
      throw new Error(`Unexpected ${queryName} query`);
    }
    return builder;
  };

  return {
    select: jest.fn(() => nextBuilder('select')),
    selectDistinct: jest.fn(() => nextBuilder('selectDistinct')),
  };
}

export function createQueryMock(routes: QueryRoute[]) {
  return {
    select: jest.fn((selection?: unknown) =>
      createMatchedSelectBuilder('select', selection, routes),
    ),
    selectDistinct: jest.fn((selection?: unknown) =>
      createMatchedSelectBuilder('selectDistinct', selection, routes),
    ),
  };
}

export function createTxMock(
  selectBuildersOrOptions:
    | SelectBuilder[]
    | {
        selects: Array<SelectBuilder | QueryRoute>;
        insertReturning?: unknown[] | undefined;
        updateReturning?: unknown[] | undefined;
      },
) {
  const selects = Array.isArray(selectBuildersOrOptions)
    ? selectBuildersOrOptions
    : selectBuildersOrOptions.selects;
  const usesQueryRoutes = selects.every(isQueryRoute);
  const selectBuilders = usesQueryRoutes ? [] : (selects as SelectBuilder[]);
  const queryRoutes = usesQueryRoutes ? (selects as QueryRoute[]) : [];
  const insertReturning = Array.isArray(selectBuildersOrOptions)
    ? undefined
    : selectBuildersOrOptions.insertReturning;
  const updateReturning = Array.isArray(selectBuildersOrOptions)
    ? undefined
    : selectBuildersOrOptions.updateReturning;
  const queue = [...selectBuilders];

  const nextBuilder = (queryName: string) => {
    const builder = queue.shift();
    if (!builder) {
      throw new Error(`Unexpected tx ${queryName} query`);
    }
    return builder;
  };

  const tx = {
    insertValues: undefined as unknown,
    updateSet: undefined as unknown,
    select: jest.fn((selection?: unknown) =>
      usesQueryRoutes
        ? createMatchedSelectBuilder('select', selection, queryRoutes)
        : nextBuilder('select'),
    ),
    selectDistinct: jest.fn((selection?: unknown) =>
      usesQueryRoutes
        ? createMatchedSelectBuilder('selectDistinct', selection, queryRoutes)
        : nextBuilder('selectDistinct'),
    ),
    delete: jest.fn(() => ({
      where: jest.fn(() => Promise.resolve()),
    })),
    insert: jest.fn(() => ({
      values: jest.fn((values: unknown) => {
        tx.insertValues = values;
        return {
          returning: jest.fn(() => Promise.resolve(insertReturning ?? [])),
        };
      }),
    })),
    update: jest.fn(() => ({
      set: jest.fn((values: unknown) => {
        tx.updateSet = values;
        return {
          where: jest.fn(() => ({
            returning: jest.fn(() => Promise.resolve(updateReturning ?? [])),
          })),
        };
      }),
    })),
  };

  return tx;
}

export function matchQuery(options: {
  kind?: QueryShape['kind'];
  selection?: string[];
  from?: unknown;
  whereRight?: unknown;
}) {
  return (query: QueryShape) => {
    if (options.kind && query.kind !== options.kind) return false;
    if (options.from !== undefined && query.from !== options.from) return false;
    if (
      options.selection &&
      getSelectionKeys(query.selection).join(',') !== options.selection.join(',')
    ) {
      return false;
    }
    if (
      options.whereRight !== undefined &&
      getWhereRightValues(query.where).every((value) =>
        Array.isArray(value)
          ? !value.includes(options.whereRight)
          : value !== options.whereRight,
      )
    ) {
      return false;
    }
    return true;
  };
}

function createMatchedSelectBuilder(
  kind: QueryShape['kind'],
  selection: unknown,
  routes: QueryRoute[],
): SelectBuilder {
  const query: QueryShape = {
    kind,
    selection,
    orderBy: [],
  };
  const builder = {} as SelectBuilder;

  const resolve = () => {
    const route = routes.find((item) => item.match(query));
    if (!route) {
      throw new Error(`Unexpected ${kind} query: ${JSON.stringify(query)}`);
    }
    return route.result;
  };

  Object.assign(builder, {
    from: jest.fn((table: unknown) => {
      query.from = table;
      return builder;
    }),
    innerJoin: jest.fn(() => builder),
    leftJoin: jest.fn(() => builder),
    where: jest.fn((condition: unknown) => {
      query.where = condition;
      return builder;
    }),
    orderBy: jest.fn((...args: unknown[]) => {
      query.orderBy = args;
      return builder;
    }),
    limit: jest.fn((value?: unknown) => {
      query.limit = value;
      return builder;
    }),
    offset: jest.fn((value?: unknown) => {
      query.offset = value;
      return builder;
    }),
    then: jest.fn((onFulfilled: (value: unknown[]) => unknown) =>
      Promise.resolve(onFulfilled(resolve())),
    ),
  });

  return builder;
}

function isQueryRoute(item: SelectBuilder | QueryRoute): item is QueryRoute {
  return typeof (item as QueryRoute).match === 'function';
}

function getSelectionKeys(selection: unknown) {
  if (!selection || typeof selection !== 'object') return [];
  return Object.keys(selection);
}

function getWhereRightValues(where: unknown): unknown[] {
  if (!where || typeof where !== 'object') return [];
  const expression = where as { right?: unknown; args?: unknown[] };
  return [
    ...(Object.prototype.hasOwnProperty.call(expression, 'right')
      ? [expression.right]
      : []),
    ...(expression.args ?? []).flatMap(getWhereRightValues),
  ];
}
