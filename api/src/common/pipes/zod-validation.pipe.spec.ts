import { HttpException, HttpStatus } from '@nestjs/common';
import {
  ERROR_CODES,
  zodIssueToAppErrorDetail,
} from '@saas-forge/contracts/error';
import { z } from 'zod';
import { ZodValidationPipe } from './zod-validation.pipe';

describe('ZodValidationPipe', () => {
  it('returns parsed values from the schema', () => {
    const pipe = new ZodValidationPipe(
      z.object({
        page: z.coerce.number().int().min(1),
      }),
    );

    expect(pipe.transform({ page: '2' })).toEqual({ page: 2 });
  });

  it('throws a structured validation error for invalid values', () => {
    const pipe = new ZodValidationPipe(
      z.object({
        name: z.string().min(1),
      }),
    );

    let exception: unknown;
    try {
      pipe.transform({ name: '' });
    } catch (error) {
      exception = error;
    }

    expect(exception).toBeInstanceOf(HttpException);
    if (!(exception instanceof HttpException)) {
      throw new Error('Expected HttpException');
    }

    expect(exception.getStatus()).toBe(HttpStatus.BAD_REQUEST);
    expect(exception.getResponse()).toMatchObject({
      code: ERROR_CODES.VALIDATION_FAILED.code,
      key: ERROR_CODES.VALIDATION_FAILED.key,
      message: ERROR_CODES.VALIDATION_FAILED.message,
      details: [
        {
          key: 'validation.required',
          message: 'Too small: expected string to have >=1 characters',
          args: {
            field: 'name',
            minLength: 1,
            minimum: 1,
          },
        },
      ],
    });
  });

  it('maps zod issue constraints to i18n keys and args', () => {
    const result = z
      .object({
        user: z.object({
          name: z.string().max(100),
        }),
      })
      .safeParse({ user: { name: 'x'.repeat(101) } });

    expect(result.success).toBe(false);
    if (result.success) {
      throw new Error('Expected validation to fail');
    }

    expect(zodIssueToAppErrorDetail(result.error.issues[0]!)).toMatchObject({
      key: 'validation.string.maxLength',
      message: 'Too big: expected string to have <=100 characters',
      args: {
        field: 'user.name',
        maxLength: 100,
        maximum: 100,
      },
    });
  });

  it('uses the zod issue path as a detail arg field', () => {
    const result = z
      .object({
        users: z.array(
          z.object({
            name: z.string().max(3),
          }),
        ),
      })
      .safeParse({ users: [{ name: 'Alice' }] });

    expect(result.success).toBe(false);
    if (result.success) {
      throw new Error('Expected validation to fail');
    }

    expect(zodIssueToAppErrorDetail(result.error.issues[0]!)).toMatchObject({
      args: {
        field: 'users.0.name',
      },
    });
  });

  it('maps non-exact string minimum 1 to required', () => {
    const result = z.string().min(1).safeParse('');

    expect(result.success).toBe(false);
    if (result.success) {
      throw new Error('Expected validation to fail');
    }

    expect(zodIssueToAppErrorDetail(result.error.issues[0]!)).toMatchObject({
      key: 'validation.required',
      message: 'Too small: expected string to have >=1 characters',
    });
    expect(zodIssueToAppErrorDetail(result.error.issues[0]!)).not.toHaveProperty(
      'args.field',
    );
  });

  it('allows zod issue params to override i18n keys', () => {
    expect(
      zodIssueToAppErrorDetail({
        code: 'custom',
        path: ['user', 'name'],
        message: 'Fallback message',
        params: {
          i18nKey: 'validation.user.displayName',
        },
      }),
    ).toMatchObject({
      key: 'validation.user.displayName',
      message: 'Fallback message',
      args: {
        field: 'user.name',
      },
    });
  });
});
