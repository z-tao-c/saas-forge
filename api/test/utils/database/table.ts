export function createTableMock(name: string) {
  return new Proxy(
    {},
    {
      get: (_target, property) => `${name}.${String(property)}`,
    },
  );
}
