/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { NotFoundView } from '@/features/app/views/not-found.view';
import { renderWithProviders } from '@/test/test-utils';

describe('NotFoundView', () => {
  it('says the page was not found and links home', () => {
    renderWithProviders(<NotFoundView />, { route: '/nope' });

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
  });
});
