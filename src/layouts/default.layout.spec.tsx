/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { act, screen } from '@testing-library/react';
import appDataReducer, { setAppBarPosition, setSideDrawerOpen } from '@/store/app/app-data.slice';
import { DefaultLayout } from '@/layouts/default.layout';
import { stubMatchMedia } from '@/test/match-media';
import { renderRoutesWithProviders } from '@/test/test-utils';

/** Renders DefaultLayout as the `/` route, with a child route that shows "Orders". */
const renderLayout = (
  options: Parameters<typeof renderRoutesWithProviders>[1] = {},
): ReturnType<typeof renderRoutesWithProviders> =>
  renderRoutesWithProviders(
    [{ path: '/', Component: DefaultLayout, children: [{ index: true, element: 'Orders' }] }],
    options,
  );

/** True when `first` comes before `second` in the document. */
const isBefore = (first: HTMLElement, second: HTMLElement): boolean =>
  (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

describe('DefaultLayout', () => {
  it('renders the matching child route in main', () => {
    renderLayout();

    expect(screen.getByRole('main')).toHaveTextContent('Orders');
  });

  it('puts the app bar above main by default', () => {
    renderLayout();

    expect(isBefore(screen.getByRole('navigation'), screen.getByRole('main'))).toBe(true);
  });

  it('puts the app bar below main with BOTTOM', () => {
    const appData = appDataReducer(undefined, setAppBarPosition('BOTTOM'));

    renderLayout({ preloadedState: { appData } });

    expect(isBefore(screen.getByRole('main'), screen.getByRole('navigation'))).toBe(true);
  });

  it('moves the app bar when its position changes', () => {
    const { store } = renderLayout();

    act(() => {
      store.dispatch(setAppBarPosition('BOTTOM'));
    });

    expect(isBefore(screen.getByRole('main'), screen.getByRole('navigation'))).toBe(true);
  });

  it('blocks the page while the side drawer overlays it below lg', () => {
    const appData = appDataReducer(undefined, setSideDrawerOpen());

    renderLayout({ preloadedState: { appData } });

    expect(screen.queryByRole('main')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('keeps the page usable while the side drawer pushes it from lg up', () => {
    stubMatchMedia(true);
    const appData = appDataReducer(undefined, setSideDrawerOpen());

    renderLayout({ preloadedState: { appData } });

    expect(screen.getByRole('main')).toHaveTextContent('Orders');
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });
});
