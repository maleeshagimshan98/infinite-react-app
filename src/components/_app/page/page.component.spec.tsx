/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import appDataReducer, { setAppBarTitle, type IAppDataState } from '@/store/app/app-data.slice';
import { Page } from '@/components/_app/page/page.component';
import { renderWithProviders } from '@/test/test-utils';

/** App data whose app bar already shows `title`, built from the slice's own initial state. */
const appDataWithTitle = (title: string): IAppDataState => appDataReducer(undefined, setAppBarTitle(title));

describe('Page', () => {
  it('renders its children', () => {
    renderWithProviders(
      <Page appBarTitle="Orders">
        <p>Order list</p>
      </Page>,
    );

    expect(screen.getByText('Order list')).toBeInTheDocument();
  });

  it('sets the app bar title', () => {
    const { store } = renderWithProviders(<Page appBarTitle="Orders" />);

    expect(store.getState().appData.appBar.title).toBe('Orders');
  });

  it('keeps the current title when it has none', () => {
    const { store } = renderWithProviders(<Page />, { preloadedState: { appData: appDataWithTitle('Orders') } });

    expect(store.getState().appData.appBar.title).toBe('Orders');
  });

  it("doesn't clear its parent's title when a child Page has none", () => {
    const { store } = renderWithProviders(
      <Page appBarTitle="Orders">
        <Page>
          <p>Overlay</p>
        </Page>
      </Page>,
    );

    expect(screen.getByText('Overlay')).toBeInTheDocument();
    expect(store.getState().appData.appBar.title).toBe('Orders');
  });

  it("sets a child Page's title when it has one", () => {
    const { store } = renderWithProviders(
      <Page appBarTitle="Orders">
        <Page appBarTitle="Create order" />
      </Page>,
    );

    expect(store.getState().appData.appBar.title).toBe('Create order');
  });
});
