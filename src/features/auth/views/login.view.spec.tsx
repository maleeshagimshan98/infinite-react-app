/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { LoginView } from '@/features/auth/views/login.view';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/test-utils';

describe('LoginView', () => {
  it('keeps the logged-in user and the access token in the store, not in localStorage', async () => {
    vi.stubEnv('VITE_API_URL', '/api');
    server.use(
      http.post('/api/auth/login', () =>
        HttpResponse.json({ status: 'ok', code: 201, data: [{ id: '7', token: 'abc' }] }),
      ),
    );
    const { store, user } = renderWithProviders(<LoginView />);

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Login successful')).toBeInTheDocument();
    expect(store.getState().user.currentUser).toEqual({ id: '7', name: '' });
    expect(store.getState().user.accessToken).toBe('abc');
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('customerId')).toBeNull();
  });
});
