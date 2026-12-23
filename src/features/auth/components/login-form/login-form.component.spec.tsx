/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { InitialEntry, RouteObject } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { LoginForm } from '@/features/auth/components/login-form/login-form.component';
import { server } from '@/test/msw/server';
import { renderRoutesWithProviders } from '@/test/test-utils';

const routes: RouteObject[] = [
  {
    path: '/auth/login',
    element: (
      <>
        <ToastContainer />
        <LoginForm />
      </>
    ),
  },
  { path: '/', element: <p>Home page</p> },
  { path: '/orders', element: <p>Orders page</p> },
];

const fillIn = async (user: UserEvent, email: string, password: string): Promise<void> => {
  if (email) {
    await user.type(screen.getByLabelText('Email'), email);
  }
  if (password) {
    await user.type(screen.getByLabelText('Password'), password);
  }
  await user.click(screen.getByRole('button', { name: 'Login' }));
};

const renderLoginForm = (
  initialEntries: InitialEntry[] = ['/auth/login'],
): ReturnType<typeof renderRoutesWithProviders> => renderRoutesWithProviders(routes, { initialEntries });

describe('LoginForm', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', '/api');
  });

  it('logs in, keeps the user and token in the store only, and opens the home page', async () => {
    server.use(
      http.post('/api/auth/login', () =>
        HttpResponse.json({ status: 'ok', code: 201, data: [{ id: '7', token: 'abc' }] }),
      ),
    );
    const { store, user } = renderLoginForm();

    await fillIn(user, 'ada@example.com', 'secret');

    expect(await screen.findByText('Home page')).toBeInTheDocument();
    expect(store.getState().user.currentUser).toEqual({ id: '7', name: '' });
    expect(store.getState().user.accessToken).toBe('abc');
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('customerId')).toBeNull();
  });

  it('opens the page the 401 redirect saved', async () => {
    server.use(
      http.post('/api/auth/login', () =>
        HttpResponse.json({ status: 'ok', code: 201, data: [{ id: '7', token: 'abc' }] }),
      ),
    );
    const { user } = renderLoginForm([{ pathname: '/auth/login', state: { from: '/orders' } }]);

    await fillIn(user, 'ada@example.com', 'secret');

    expect(await screen.findByText('Orders page')).toBeInTheDocument();
  });

  it('shows the rejected message and stays on the form when the credentials are wrong', async () => {
    server.use(http.post('/api/auth/login', () => new HttpResponse(null, { status: 401 })));
    const { store, user } = renderLoginForm();

    await fillIn(user, 'ada@example.com', 'wrong');

    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
    expect(store.getState().user.login).toEqual({ status: 'failed', error: 'Invalid credentials' });
  });

  it('asks for both fields before sending anything', async () => {
    const { store, user } = renderLoginForm();

    await fillIn(user, 'ada@example.com', '');

    expect(await screen.findByText('Please fill up all fields')).toBeInTheDocument();
    expect(store.getState().user.login.status).toBe('idle');
  });
});
