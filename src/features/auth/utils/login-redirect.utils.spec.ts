/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { getRedirectPath } from '@/features/auth/utils/login-redirect.utils';

describe('getRedirectPath', () => {
  it('returns the saved page', () => {
    expect(getRedirectPath({ from: '/orders?page=2' })).toBe('/orders?page=2');
  });

  it.each([
    ['no state', null],
    ['a state without from', { other: '/orders' }],
    ['a from that is not a string', { from: 42 }],
    ['an auth page', { from: '/auth/logout' }],
    ['another site', { from: '//evil.example' }],
    ['a full URL', { from: 'https://evil.example' }],
  ])('returns the home page for %s', (_case, state) => {
    expect(getRedirectPath(state)).toBe('/');
  });
});
