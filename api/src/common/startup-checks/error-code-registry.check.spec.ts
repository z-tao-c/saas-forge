import { ERROR_CODES } from '@saas-forge/contracts/error';
import { checkErrorCodeRegistry } from './error-code-registry.check';

describe('checkErrorCodeRegistry', () => {
  it('passes when error codes are unique', () => {
    expect(() => checkErrorCodeRegistry()).not.toThrow();
  });

  it('throws when duplicate error codes are detected', () => {
    const originalCode = ERROR_CODES.INVALID_REQUEST.code;

    Object.defineProperty(ERROR_CODES.INVALID_REQUEST, 'code', {
      configurable: true,
      value: ERROR_CODES.UNKNOWN_ERROR.code,
    });

    try {
      expect(() => checkErrorCodeRegistry()).toThrow(
        /Duplicate error code detected\./,
      );
    } finally {
      Object.defineProperty(ERROR_CODES.INVALID_REQUEST, 'code', {
        configurable: true,
        value: originalCode,
      });
    }
  });
});
