/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { act, screen } from '@testing-library/react';
import appDataReducer, { setAppBarPosition, setSideDrawerOpen } from '@/store/app/app-data.slice';
import { DefaultLayout } from '@/layouts/default.layout';
import { stubMatchMedia } from '@/test/match-media';
import { renderWithProviders } from '@/test/test-utils';

/** True when `first` comes before `second` in the document. */
const isBefore = (first: HTMLElement, second: HTMLElement): boolean =>
  (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

describe('DefaultLayout', () => {
  it('renders its children in main', () => {
    renderWithProviders(<DefaultLayout>Orders</DefaultLayout>);

    expect(screen.getByRole('main')).toHaveTextContent('Orders');
  });

  it('puts the app bar above main by default', () => {
    renderWithProviders(<DefaultLayout>Orders</DefaultLayout>);

    expect(isBefore(screen.getByRole('navigation'), screen.getByRole('main'))).toBe(true);
  });

  it('puts the app bar below main with BOTTOM', () => {
    const appData = appDataReducer(undefined, setAppBarPosition('BOTTOM'));

    renderWithProviders(<DefaultLayout>Orders</DefaultLayout>, { preloadedState: { appData } });

    expect(isBefore(screen.getByRole('main'), screen.getByRole('navigation'))).toBe(true);
  });

  it('moves the app bar when its position changes', () => {
    const { store } = renderWithProviders(<DefaultLayout>Orders</DefaultLayout>);

    act(() => {
      store.dispatch(setAppBarPosition('BOTTOM'));
    });

    expect(isBefore(screen.getByRole('main'), screen.getByRole('navigation'))).toBe(true);
  });

  it('blocks the page while the side drawer overlays it below lg', () => {
    const appData = appDataReducer(undefined, setSideDrawerOpen());

    renderWithProviders(<DefaultLayout>Orders</DefaultLayout>, { preloadedState: { appData } });

    expect(screen.queryByRole('main')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('keeps the page usable while the side drawer pushes it from lg up', () => {
    stubMatchMedia(true);
    const appData = appDataReducer(undefined, setSideDrawerOpen());

    renderWithProviders(<DefaultLayout>Orders</DefaultLayout>, { preloadedState: { appData } });

    expect(screen.getByRole('main')).toHaveTextContent('Orders');
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });
});
