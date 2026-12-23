/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { HttpError } from '@/app/errors/http.error';
import { InfiniteReactAppError } from '@/app/errors/infinite-react-app.error';

describe('HttpError', () => {
  it('is an InfiniteReactAppError with the HTTP status', () => {
    const error = new HttpError('Not found', 404);

    expect(error).toBeInstanceOf(InfiniteReactAppError);
    expect(error.name).toBe('HttpError');
    expect(error.message).toBe('Not found');
    expect(error.status).toBe(404);
  });

  it('has no status when no reply arrived', () => {
    const cause = new Error('Network Error');

    const error = new HttpError('Network Error', undefined, { cause });

    expect(error.status).toBeUndefined();
    expect(error.cause).toBe(cause);
  });
});
