/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { InfiniteReactAppError } from '@/app/errors/infinite-react-app.error';

describe('InfiniteReactAppError', () => {
  it('is an Error with its own name and the given message', () => {
    const error = new InfiniteReactAppError('Something broke');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('InfiniteReactAppError');
    expect(error.message).toBe('Something broke');
  });

  it('keeps the error that caused it', () => {
    const cause = new Error('low-level failure');

    const error = new InfiniteReactAppError('Something broke', { cause });

    expect(error.cause).toBe(cause);
  });
});
