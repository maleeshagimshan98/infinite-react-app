/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { AuthLayout } from '@/layouts/auth.layout';
import { renderRoutesWithProviders } from '@/test/test-utils';

describe('AuthLayout', () => {
  it('renders the matching child route, with no app bar', () => {
    renderRoutesWithProviders(
      [{ path: '/auth', Component: AuthLayout, children: [{ path: 'login', element: <p>Login form</p> }] }],
      { initialEntries: ['/auth/login'] },
    );

    expect(screen.getByText('Login form')).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
