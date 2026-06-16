export interface ValueChange {
  from: unknown;
  to: unknown;
}

export interface ArrayChange {
  add: unknown[];
  remove: unknown[];
}

export interface SummaryChange {
  changed: true;
}

export type ObjectFieldChange = ValueChange | ArrayChange | SummaryChange;

export type ObjectChanges = Record<string, ObjectFieldChange>;

export interface DiffObjectOptions {
  filterFields?: readonly string[];
  summaryFields?: readonly string[];
}

function differenceByObjectIs(source: unknown[], target: unknown[]) {
  const remaining = [...target];

  return source.filter((sourceItem) => {
    const matchIndex = remaining.findIndex((targetItem) =>
      Object.is(sourceItem, targetItem),
    );

    if (matchIndex >= 0) {
      remaining.splice(matchIndex, 1);
      return false;
    }

    return true;
  });
}

export function diffObject(
  fromObject: Record<string, unknown>,
  toObject: Record<string, unknown>,
  options: DiffObjectOptions = {},
): ObjectChanges {
  const excludedFields = new Set(options.filterFields);
  const summarizedFields = new Set(options.summaryFields);
  const changes: ObjectChanges = {};

  for (const [field, toValue] of Object.entries(toObject)) {
    if (excludedFields.has(field)) {
      continue;
    }

    const fromValue = fromObject[field];

    if (Array.isArray(fromValue) && Array.isArray(toValue)) {
      const add = differenceByObjectIs(toValue, fromValue);
      const remove = differenceByObjectIs(fromValue, toValue);

      if (add.length || remove.length) {
        changes[field] = summarizedFields.has(field)
          ? { changed: true }
          : {
              add,
              remove,
            };
      }
      continue;
    }

    if (!Object.is(toValue, fromValue)) {
      changes[field] = summarizedFields.has(field)
        ? { changed: true }
        : {
            from: fromValue,
            to: toValue,
          };
    }
  }

  return changes;
}
