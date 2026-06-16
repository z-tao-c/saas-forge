export function createIncrementingUuidV7(start = 0): () => string {
  let uuidCounter = start;

  return () => {
    uuidCounter += 1;
    return `10000000-0000-7000-8000-${String(uuidCounter).padStart(12, '0')}`;
  };
}
