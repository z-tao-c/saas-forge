import { HttpStatus, Injectable, type PipeTransform } from '@nestjs/common';
import {
  ERROR_CODES,
  zodIssueToAppErrorDetail,
} from '@saas-forge/contracts/error';
import type { z } from 'zod';
import { throwAppError } from '../errors/app-error.exception';

@Injectable()
export class ZodValidationPipe<TOutput> implements PipeTransform {
  constructor(private readonly schema: z.ZodType<TOutput>) {}

  transform(value: unknown): TOutput {
    const result = this.schema.safeParse(value);

    if (result.success) {
      return result.data;
    }

    throwAppError(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.VALIDATION_FAILED,
      result.error.issues.map(zodIssueToAppErrorDetail),
    );
  }
}
