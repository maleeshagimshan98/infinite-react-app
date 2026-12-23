/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it, vi } from 'vitest';
import type React from 'react';
import { screen } from '@testing-library/react';
import { InfiniteReactAppError } from '@/app/errors/infinite-react-app.error';
import { AppErrorView } from '@/features/app/views/app-error.view';
import { renderRoutesWithProviders } from '@/test/test-utils';

const BrokenLayout: React.FC = () => {
  throw new InfiniteReactAppError('The layout could not be shown.');
};

describe('AppErrorView', () => {
  it('shows an error a layout threw, on its own page', () => {
    // React and React Router log every error a boundary catches. This one is on purpose.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    renderRoutesWithProviders([{ ErrorBoundary: AppErrorView, children: [{ path: '/', Component: BrokenLayout }] }]);

    expect(screen.getByRole('main')).toHaveTextContent('The layout could not be shown.');
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
  });
});
