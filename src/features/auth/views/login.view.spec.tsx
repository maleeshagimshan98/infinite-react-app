/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { LoginView } from '@/features/auth/views/login.view';
import { renderWithProviders } from '@/test/test-utils';

// LoginForm's own spec covers logging in.
describe('LoginView', () => {
  it('shows the login heading and the login form', () => {
    renderWithProviders(<LoginView />, { route: '/auth/login' });

    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
  });
});
