/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { routes } from '@/routes/routes';
import { renderRoutesWithProviders } from '@/test/test-utils';

describe('routes', () => {
  it('renders the home page inside DefaultLayout', () => {
    renderRoutesWithProviders(routes, { initialEntries: ['/'] });

    expect(screen.getByRole('main')).toHaveTextContent('Home');
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  it('renders the auth pages inside AuthLayout, without the app bar', () => {
    renderRoutesWithProviders(routes, { initialEntries: ['/auth/login'] });

    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('opens the login page for /auth on its own', async () => {
    const { router } = renderRoutesWithProviders(routes, { initialEntries: ['/auth'] });

    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/auth/login');
  });

  it.each(['/nope', '/auth/nope'])('renders the not-found page, with no layout, for %s', (url) => {
    renderRoutesWithProviders(routes, { initialEntries: [url] });

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
