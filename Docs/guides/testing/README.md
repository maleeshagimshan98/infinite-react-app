# Testing guide

| Layer                                         | Tool                                                       | Where                    |
| --------------------------------------------- | ---------------------------------------------------------- | ------------------------ |
| Unit and component tests                      | Vitest 5 (jsdom) + Testing Library + user-event + jest-dom | `*.spec.ts(x)` in `src/` |
| HTTP mocking                                  | MSW 3                                                      | `src/test/msw/`          |
| End-to-end tests                              | Playwright (Chromium)                                      | `e2e/*.spec.ts`          |
| Shared helpers (`renderWithProviders`, setup) | —                                                          | `src/test/`              |

Vitest reads its config from the `test` block in [`vite.config.mjs`](../../../vite.config.mjs), so the `@/` alias,
the React plugin and `import.meta.env` work in specs exactly as they do in the app.

## Commands

```bash
npm test                  # every spec in src/, once
npm run test:watch        # re-run specs as files change
npm run test:coverage     # + v8 coverage: text table and coverage/index.html
npm run test:e2e          # Playwright; starts the dev server if it isn't running
npm run test:e2e:types    # type-check e2e/ and playwright.config.ts
```

The first E2E run needs a browser: `npx playwright install chromium`.

## Where specs go

A spec sits **next to the file it tests** and is named after it, plus `.spec`:

| Source                 | Spec                        |
| ---------------------- | --------------------------- |
| `button.component.tsx` | `button.component.spec.tsx` |
| `login.view.tsx`       | `login.view.spec.tsx`       |
| `app-data.slice.ts`    | `app-data.slice.spec.ts`    |
| `useClickAway.ts`      | `useClickAway.spec.ts`      |
| `user.service.ts`      | `user.service.spec.ts`      |

Use `.spec.tsx` only when the spec contains JSX. Specs follow every rule in [Docs/rules](../../rules/README.md):
copyright header, `@/` imports, `import type`, no `any`.

E2E specs are the exception: they live in `e2e/` and test the running app, so they never import from `src/`.

## Writing a spec

Import the test API from `vitest` explicitly. Globals are off, so `describe`, `it`, `expect` and `vi` are not
ambient:

```ts
import { describe, expect, it, vi } from 'vitest';
```

`src/test/setup.ts` runs before every spec file. It adds the jest-dom matchers (`toBeInTheDocument`, `toHaveAttribute`,
…), unmounts rendered components after each test, and starts the MSW server. Vitest also restores mocks
(`restoreMocks`) and `vi.stubEnv` values (`unstubEnvs`) after each test.

jsdom has no `window.matchMedia`, which `useMediaQuery` needs, so `setup.ts` stubs it before each test with every
media query reporting `false`: a small screen. For a large one, call `stubMatchMedia(true)` from `@/test/match-media`
at the start of the test. `setup.ts` removes the stub after each test. See
[`side-drawer.component.spec.tsx`](../../../src/components/_app/side-drawer/side-drawer.component.spec.tsx).

### Store slices

Test the reducer as a plain function: state in, action in, state out. See
[`app-data.slice.spec.ts`](../../../src/store/app/app-data.slice.spec.ts).

```ts
const state = appDataReducer(undefined, setAppBarTitle('Orders'));
expect(state.appBar.title).toBe('Orders');
```

For a thunk, build its lifecycle actions with its action creators (`fetchOrders.fulfilled(orders, 'request-1')`), or
dispatch the whole thunk to a `setupStore()` store with an MSW handler answering the request. See
[Tests](../feature/README.md#tests) in the Feature guide.

### Components that don't use the store or router

Use `render` and `screen` from `@testing-library/react`. See
[`button.component.spec.tsx`](../../../src/components/button/button.component.spec.tsx).

### Components and views that use the store or router

Use `renderWithProviders` from `@/test/test-utils`. Each call creates a **new real store**, so no state leaks between
tests. Don't mock the store or the typed hooks. See
[`side-menu.component.spec.tsx`](../../../src/components/side-menu/side-menu.component.spec.tsx).

```tsx
const { store, user } = renderWithProviders(<SideMenu />, {
  preloadedState: { appData: openDrawerState() }, // seed state (optional)
  route: '/orders', // starting URL for the MemoryRouter (optional, default '/')
});

await user.click(screen.getByRole('link', { name: 'Home' }));
expect(store.getState().appData.sideDrawer.isOpen).toBe(false);
```

Build preloaded state from the slice itself (`appDataReducer(undefined, someAction())`) rather than writing whole
state objects by hand, so specs keep working when the state grows.

### Layouts, route error boundaries and the route tree

`renderWithProviders` wraps the component in a `MemoryRouter`, which can't render route objects. For what needs a
data router (a layout that renders an `<Outlet />`, a route's `ErrorBoundary`, a component that reads
`location.state`, or the app's own `routes`), use `renderRoutesWithProviders(routes, options)` from
`@/test/test-utils`. It renders the routes with `createMemoryRouter` inside a fresh store, and returns `store`,
`user` and `router` (read `router.state.location` after a navigation). See
[`routes.spec.tsx`](../../../src/routes/routes.spec.tsx) and
[`default.layout.spec.tsx`](../../../src/layouts/default.layout.spec.tsx).

```tsx
const { router } = renderRoutesWithProviders(
  [{ path: '/', Component: DefaultLayout, children: [{ index: true, element: 'Orders' }] }],
  { initialEntries: ['/'], preloadedState: { appData } }, // both optional
);
```

A route whose view throws on purpose (to test an `ErrorBoundary`) makes React and React Router log the error. Silence
that in the spec with `vi.spyOn(console, 'error').mockImplementation(() => undefined)`. `restoreMocks` undoes it
after the test. See [`route-error.component.spec.tsx`](../../../src/components/route-error/route-error.component.spec.tsx).

### Queries and interactions

- Find elements the way a user would. Prefer `getByRole` (with `name`), then `getByLabelText`, `getByText`. Use
  `getByTestId` only when nothing else works.
- Use `queryBy…` only to assert that something is **not** there. Use `findBy…` to wait for something to appear.
- Interact through the `user` returned by `renderWithProviders` (or `userEvent.setup()`), and `await` every call.
  Don't use `fireEvent`.
- `eslint-plugin-testing-library` and `@vitest/eslint-plugin` flag most mistakes here.

### Environment variables

Use `vi.stubEnv('VITE_APP_NAME', 'Test App')`. Vitest resets it after the test.

### API calls

Mock HTTP with MSW, not by mocking axios. Add a handler for one test with `server.use`. MSW removes it after the test:

```ts
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw/server';

server.use(http.get('/api/users/1', () => HttpResponse.json({ id: '1', name: 'Ada' })));
```

- `httpClient` reads `VITE_API_URL` on each request: stub it to a relative path (`vi.stubEnv('VITE_API_URL', '/api')`)
  and answer `/api/…` in the handler. It sends no token unless the spec configures one, as `src/main.tsx` does:
  `configureHttpClient({ getAccessToken: () => store.getState().user.accessToken })`. `setup.ts` resets that
  configuration after each test.
- Put handlers that most specs need in `src/test/msw/handlers.ts`.
- **The mock API.** Once an API has been mocked from a Postman collection (see the
  [Mock server guide](../mock-server/README.md)), `handlers.ts` spreads its handlers (`@/mocks/handlers`), so every
  spec starts with the collection's success responses. A test overrides one with a scenario
  (`server.use(orderScenarios.fetchOrdersServerError)`) or an inline handler, and compares results with the fixtures
  (`fetchOrdersSuccess`). The mock handlers match any origin and API root (`*/orders`), so they answer whatever
  `VITE_API_URL` is stubbed to. An endpoint the collection doesn't cover still fails the test.
- A request that **no handler covers fails the test** (`onUnhandledFrame: 'error'`), so a spec never reaches a real
  server.
- jsdom enforces CORS on `XMLHttpRequest`, which axios uses. A handler for a **cross-origin** URL must send
  `Access-Control-Allow-Origin`, or axios reports a `Network Error`. Same-origin and relative URLs need nothing.
  See [`server.spec.ts`](../../../src/test/msw/server.spec.ts).

## E2E tests

Keep E2E tests few: one per critical user flow (sign in, the main task of each feature). Everything else belongs in
unit and component specs, which are faster and easier to debug. Configuration is in
[`playwright.config.ts`](../../../playwright.config.ts). Results go to `playwright-report/` and `test-results/`
(both git-ignored).

## Before calling work done

`npm test`, `npm run lint` and `npx tsc -p tsconfig.json` report nothing new. `tsc` type-checks specs too, because
they live in `src/`.
