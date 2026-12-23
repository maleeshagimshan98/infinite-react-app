/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import type React from 'react';
import { screen } from '@testing-library/react';
import type { RouteObject } from 'react-router-dom';
import { InfiniteReactAppError } from '@/app/errors/infinite-react-app.error';
import { RouteError } from '@/components/route-error/route-error.component';
import { renderRoutesWithProviders } from '@/test/test-utils';

const BrokenView: React.FC = () => {
  throw new InfiniteReactAppError('The orders could not be loaded.');
};

const routes: RouteObject[] = [
  {
    path: '/',
    ErrorBoundary: RouteError,
    children: [
      { index: true, element: <p>Home page</p> },
      { path: 'orders', Component: BrokenView },
    ],
  },
];

describe('RouteError', () => {
  beforeEach(() => {
    // React and React Router log every error a boundary catches. These errors are on purpose.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('shows the message of an error a view threw, and a way home', async () => {
    const { user } = renderRoutesWithProviders(routes, { initialEntries: ['/orders'] });

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByText('The orders could not be loaded.')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Go to the home page' }));

    expect(await screen.findByText('Home page')).toBeInTheDocument();
  });

  it('shows the status of an error response', () => {
    renderRoutesWithProviders(routes, { initialEntries: ['/missing'] });

    expect(screen.getByText('404 Not Found')).toBeInTheDocument();
  });
});
