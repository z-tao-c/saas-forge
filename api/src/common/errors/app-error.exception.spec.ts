import { HttpException, HttpStatus } from '@nestjs/common';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import { throwAppError } from './app-error.exception';

describe('throwAppError', () => {
  it('throws a structured app error response', () => {
    let exception: unknown;

    try {
      throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.VALIDATION_FAILED, [
        {
          key: 'validation.request_body_valid_json',
          message: 'Request body must be valid JSON',
          args: {
            field: 'body',
          },
        },
      ]);
    } catch (error) {
      exception = error;
    }

    expect(exception).toBeInstanceOf(HttpException);
    if (!(exception instanceof HttpException)) {
      throw new Error('Expected HttpException');
    }

    expect(exception.getStatus()).toBe(HttpStatus.BAD_REQUEST);
    expect(exception.getResponse()).toEqual({
      code: ERROR_CODES.VALIDATION_FAILED.code,
      key: ERROR_CODES.VALIDATION_FAILED.key,
      message: ERROR_CODES.VALIDATION_FAILED.message,
      details: [
        {
          key: 'validation.request_body_valid_json',
          message: 'Request body must be valid JSON',
          args: {
            field: 'body',
          },
        },
      ],
    });
  });
});
