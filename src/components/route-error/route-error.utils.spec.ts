/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { InfiniteReactAppError } from '@/app/errors/infinite-react-app.error';
import { getRouteErrorMessage } from '@/components/route-error/route-error.utils';

// Error responses (404s and the like) are covered through the router in route-error.component.spec.tsx.
describe('getRouteErrorMessage', () => {
  it("shows the app's own error messages", () => {
    expect(getRouteErrorMessage(new InfiniteReactAppError('The orders could not be loaded.'))).toBe(
      'The orders could not be loaded.',
    );
  });

  it.each([
    ['another Error', new TypeError("Cannot read properties of undefined (reading 'id')")],
    ['a thrown string', 'boom'],
    ['nothing', undefined],
  ])('hides the details of %s', (_case, error) => {
    expect(getRouteErrorMessage(error)).toBe('Something went wrong while showing this page.');
  });
});
