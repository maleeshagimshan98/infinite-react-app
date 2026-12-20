/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { setupStore, type AppStore, type RootState } from '@/store/store';

type TestProvidersProps = {
  store: AppStore;
  route: string;
  children: React.ReactNode;
};

/** The app-wide providers a component needs in a test: the Redux store and a router. */
const TestProviders: React.FC<TestProvidersProps> = ({ store, route, children }) => (
  <Provider store={store}>
    <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
  </Provider>
);

type WrapperProps = {
  children: React.ReactNode;
};

type RenderWithProvidersOptions = Omit<RenderOptions, 'queries' | 'wrapper'> & {
  /** State to seed a new store with. Ignored when `store` is passed. */
  preloadedState?: Partial<RootState>;
  /** An existing store. A new one is created when this is left out. */
  store?: AppStore;
  /** The URL the router starts at. Defaults to `/`. */
  route?: string;
};

type RenderWithProvidersResult = RenderResult & {
  store: AppStore;
  user: UserEvent;
};

/**
 * Renders `ui` inside a fresh Redux store and a memory router. Returns the store, a user-event instance and every
 * Testing Library query.
 */
export const renderWithProviders = (
  ui: React.ReactElement,
  {
    preloadedState,
    store = setupStore(preloadedState),
    route = '/',
    ...renderOptions
  }: RenderWithProvidersOptions = {},
): RenderWithProvidersResult => {
  const Wrapper: React.FC<WrapperProps> = ({ children }) => (
    <TestProviders store={store} route={route}>
      {children}
    </TestProviders>
  );

  // Typed as RenderOptions so `render` infers the default queries (getByRole, …) for the result.
  const options: RenderOptions = { ...renderOptions, wrapper: Wrapper };

  return {
    store,
    user: userEvent.setup(),
    ...render(ui, options),
  };
};
