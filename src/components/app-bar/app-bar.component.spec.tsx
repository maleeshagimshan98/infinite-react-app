/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { act, screen } from '@testing-library/react';
import appDataReducer, { setAppBarPosition } from '@/store/app/app-data.slice';
import { AppBar } from '@/components/app-bar/app-bar.component';
import { renderWithProviders } from '@/test/test-utils';

describe('AppBar', () => {
  it('sits at the top by default', () => {
    renderWithProviders(<AppBar />);

    expect(screen.getByTestId('app-bar-wrapper')).toHaveClass('top-0');
  });

  it('takes its position from the store', () => {
    const appData = appDataReducer(undefined, setAppBarPosition('BOTTOM'));

    renderWithProviders(<AppBar />, { preloadedState: { appData } });

    expect(screen.getByTestId('app-bar-wrapper')).toHaveClass('bottom-0');
    expect(screen.getByTestId('app-bar-wrapper')).not.toHaveClass('top-0');
  });

  it('moves when the position changes', () => {
    const { store } = renderWithProviders(<AppBar />);

    act(() => {
      store.dispatch(setAppBarPosition('BOTTOM'));
    });

    expect(screen.getByTestId('app-bar-wrapper')).toHaveClass('bottom-0');
  });
});
