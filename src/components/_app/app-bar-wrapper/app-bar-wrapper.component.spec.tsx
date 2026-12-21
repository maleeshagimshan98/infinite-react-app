/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppBarWrapper } from '@/components/_app/app-bar-wrapper/app-bar-wrapper.component';

describe('AppBarWrapper', () => {
  it('renders its children', () => {
    render(
      <AppBarWrapper position="TOP" showBackButton={true}>
        <nav>App bar</nav>
      </AppBarWrapper>,
    );

    expect(screen.getByRole('navigation')).toHaveTextContent('App bar');
  });

  it('sticks to the top with TOP', () => {
    render(
      <AppBarWrapper position="TOP" showBackButton={true}>
        <nav>App bar</nav>
      </AppBarWrapper>,
    );

    const wrapper = screen.getByTestId('app-bar-wrapper');
    expect(wrapper).toHaveClass('sticky', 'top-0');
    expect(wrapper).not.toHaveClass('bottom-0');
  });

  it('sticks to the bottom with BOTTOM', () => {
    render(
      <AppBarWrapper position="BOTTOM" showBackButton={true}>
        <nav>App bar</nav>
      </AppBarWrapper>,
    );

    const wrapper = screen.getByTestId('app-bar-wrapper');
    expect(wrapper).toHaveClass('sticky', 'bottom-0');
    expect(wrapper).not.toHaveClass('top-0');
  });
});
