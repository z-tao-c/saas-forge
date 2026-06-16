import { createIncrementingUuidV7 } from './utils/uuid';

jest.doMock('uuid', () => ({
  v7: jest.fn(createIncrementingUuidV7()),
}));
