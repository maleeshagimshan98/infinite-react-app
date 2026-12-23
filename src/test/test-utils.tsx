/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { Provider } from 'react-redux';
import {
  createMemoryRouter,
  MemoryRouter,
  RouterProvider,
  type InitialEntry,
  type RouteObject,
} from 'react-router-dom';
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

type RenderRoutesWithProvidersOptions = Omit<RenderOptions, 'queries' | 'wrapper'> & {
  /** State to seed a new store with. Ignored when `store` is passed. */
  preloadedState?: Partial<RootState>;
  /** An existing store. A new one is created when this is left out. */
  store?: AppStore;
  /** The history the router starts with; the last entry is the current page. Defaults to `['/']`. */
  initialEntries?: InitialEntry[];
};

type RenderRoutesWithProvidersResult = RenderResult & {
  store: AppStore;
  user: UserEvent;
  /** The memory router, to read `router.state.location` after a navigation. */
  router: ReturnType<typeof createMemoryRouter>;
};

/**
 * Renders route objects in a data router (`createMemoryRouter`) inside a fresh Redux store. Use it for what needs a
 * data router: layouts that render an `<Outlet />`, route `ErrorBoundary` components, or the app's own route tree.
 * (`renderWithProviders` can't: a `RouterProvider` can't sit inside its `MemoryRouter`.)
 */
export const renderRoutesWithProviders = (
  routes: RouteObject[],
  {
    preloadedState,
    store = setupStore(preloadedState),
    initialEntries = ['/'],
    ...renderOptions
  }: RenderRoutesWithProvidersOptions = {},
): RenderRoutesWithProvidersResult => {
  const router = createMemoryRouter(routes, { initialEntries });

  // Typed as RenderOptions so `render` infers the default queries (getByRole, …) for the result.
  const options: RenderOptions = renderOptions;

  return {
    store,
    user: userEvent.setup(),
    router,
    ...render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
      options,
    ),
  };
};
