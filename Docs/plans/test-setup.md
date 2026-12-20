# Test setup: Vitest + Testing Library + MSW + Playwright

## Context

`Docs/TODO.yml` ("test setup missing") lists the test setup as broken. `jest.config.js` and the `test:types` script
point to `test/setup.ts` and `test/tsconfig.json`, and neither file exists. Creating them still wouldn't be enough:
`src/components/side-menu/side-menu.component.tsx` uses `import.meta.env`, and ts-jest's CommonJS output can't compile
that, so any spec that loads it fails.

Decisions from the user:

- **Runner:** Vitest, with jsdom.
- **Spec files:** `*.spec.ts(x)` next to the file they test.
- **Shared test helpers:** in `src/test/`.
- **Extras:** coverage, MSW, Playwright E2E, and test lint rules (approved change to `eslint.config.mjs`).

Outcome: `npm test` works and every kind of code (slice, plain component, store-connected component, API mock) has a
working example spec. There is one passing E2E smoke test, and the docs and CLAUDE.md describe the setup.

Why this doesn't touch `tsconfig.json`: spec files and `src/test/` are under `src/`, so the existing tsconfig already
type-checks them and ESLint's `projectService` finds them. Specs import `describe`/`it`/`expect`/`vi` from `'vitest'`
explicitly (`globals: false`), so they need no ambient global types. The jest-dom matcher types come in through
`src/test/setup.ts`, which is also inside the tsconfig `include`.

## 1. Dependencies (package.json)

- **Remove:** `jest`, `ts-jest`, `babel-jest`, `jest-environment-jsdom`, `@jest/globals`, `@babel/core`. `@babel/core`
  was only there for babel-jest/ts-jest. `eslint-plugin-react-hooks` installs its own copy, and the repo has no Babel
  config. Delete `jest.config.js`.
- **Add (dev):** `vitest@^5.1.2`, `@vitest/coverage-v8@^5.1.2`, `jsdom@^31`, `@testing-library/user-event@^14.6`,
  `msw@^3.0`, `@playwright/test@^1.66`, `@vitest/eslint-plugin@^1.6`, `eslint-plugin-testing-library@^7.16`. I checked
  the peer ranges: Vitest 5 supports Vite 8, and the testing-library plugin supports ESLint 10.
- **Keep:** `@testing-library/react` 16, `@testing-library/dom` 10, and `@testing-library/jest-dom` 8.0.0, whose peer
  range is `vitest >=5 <6`.
- Run `npx playwright install chromium`.

## 2. Vitest config: `vite.config.mjs`

Import `defineConfig` from `'vitest/config'` instead of `'vite'`. It accepts every Vite option, and Vitest reuses the
`@/` alias, the React plugin and `import.meta.env`. Add:

```js
test: {
  environment: 'jsdom',
  include: ['src/**/*.spec.{ts,tsx}'],
  setupFiles: ['./src/test/setup.ts'],
  restoreMocks: true,
  coverage: {
    provider: 'v8',
    include: ['src/**/*.{ts,tsx}'],
    exclude: ['src/**/*.spec.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/**/index.ts'],
    reporter: ['text', 'html'],
  },
},
```

The `include` covers `src/` only, so Playwright files in `e2e/` never run under Vitest.

## 3. Store factory: `src/store/store.ts`

This is the official Redux testing pattern: each test gets its own real store. The state shape doesn't change.

- `const rootReducer = combineReducers({ appData: appDataReducer })`
- `RootState = ReturnType<typeof rootReducer>`
- `store = configureStore({ reducer: rootReducer })`, the singleton the app already uses
- `AppStore = typeof store`
- `AppDispatch = AppStore['dispatch']`
- `export const setupStore = (preloadedState?: Partial<RootState>): AppStore => configureStore({ reducer: rootReducer, ...(preloadedState === undefined ? {} : { preloadedState }) })`.
  The conditional spread satisfies `exactOptionalPropertyTypes`. The explicit `AppStore` return type satisfies
  `explicit-function-return-type`.
- `src/hooks/hooks.ts` and `src/providers/app/app.provider.tsx` don't change, because the exported names stay the same.

## 4. Shared test helpers: `src/test/`

| File                       | Contents                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/test/setup.ts`        | `import '@testing-library/jest-dom/vitest'`. `afterEach(cleanup)`, because RTL only cleans up on its own when globals are on. MSW lifecycle: `beforeAll(server.listen({ onUnhandledRequest: 'error' }))`, `afterEach(server.resetHandlers)`, `afterAll(server.close)`.                                                                                                                                                                   |
| `src/test/test-utils.tsx`  | `renderWithProviders(ui, { preloadedState?, store?, route? })` creates a store with `setupStore` unless one is passed in. It wraps `ui` in a `TestProviders` component (`<Provider store>` + `<MemoryRouter initialEntries={[route ?? '/']}>`) and returns `{ store, user: userEvent.setup(), ...render(…) }` with an explicit result type. `TestProviders` follows the component rules: `type TestProvidersProps`, typed as `React.FC`. |
| `src/test/msw/handlers.ts` | `export const handlers: RequestHandler[] = []`. Shared default handlers go here as feature APIs get written.                                                                                                                                                                                                                                                                                                                             |
| `src/test/msw/server.ts`   | `export const server = setupServer(...handlers)` (`msw/node`).                                                                                                                                                                                                                                                                                                                                                                           |

## 5. Example specs, one for each kind of code

- `src/store/app/app-data.slice.spec.ts` tests the reducer as a pure function: initial state, `setAppBarTitle`,
  `setSideDrawerOpen`/`Close`.
- `src/components/button/button.component.spec.tsx` uses plain `render`: the label renders as role `button`, `type`
  defaults to `button`, and `type="submit"` passes through.
- `src/components/side-menu/side-menu.component.spec.tsx` uses `renderWithProviders`, which covers the store, the
  router, `import.meta.env` and user-event:
  - nothing renders while the drawer is closed;
  - the Login link shows when there is no user;
  - the Logout link shows when a user is preloaded;
  - clicking an item sets `store.getState().appData.sideDrawer.isOpen` to `false`.
- `src/test/msw/server.spec.ts` is a smoke test that axios requests go through MSW:
  - `server.use(http.get(…, () => HttpResponse.json(…)))` makes `axios.get` return the mocked body;
  - a request that no handler matches is rejected.

  `src/features/auth/api/user.service.ts` is still empty, so no feature service exists to test yet.

## 6. Playwright E2E

- `playwright.config.ts` at the repo root:
  - `testDir: './e2e'`, `fullyParallel`;
  - `forbidOnly`, `retries: 2` and `workers: 1` on CI;
  - `reporter: 'html'`;
  - `use: { baseURL: 'http://localhost:5173', trace: 'on-first-retry' }`;
  - a chromium project;
  - `webServer: { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: !process.env.CI }`.
- `e2e/home.spec.ts` opens `/` and checks that the page title is "Infinite React App" and that the home view renders.
  The exact locator gets picked when the test is written.
- `e2e/tsconfig.json` extends `../tsconfig.json`. It overrides `rootDir: '..'` and `types: ['node']`, and includes
  `**/*.ts` and `../playwright.config.ts`. The root `tsconfig.json` doesn't change.
- `.gitignore`: add `coverage/`, `playwright-report/`, `test-results/`, `blob-report/`, `playwright/.cache/`.
  `.prettierignore`: add `playwright-report`, `test-results`, `blob-report`.
- `e2e/` isn't linted, because `npm run lint` covers `src` only, and adding Playwright lint rules wasn't requested.

## 7. Scripts (package.json)

```json
"test": "vitest run",
"test:watch": "vitest",
"test:coverage": "vitest run --coverage",
"test:e2e": "playwright test",
"test:e2e:types": "tsc -p e2e/tsconfig.json"
```

Remove `test:types`: the `tsc` step in `npm run build` already type-checks the specs.

## 8. ESLint: `eslint.config.mjs` (user-approved)

Add a test block after the app-source block and before `prettierConfig`, applied to `files: ['src/**/*.spec.{ts,tsx}']`.
It extends `vitest.configs.recommended` (`@vitest/eslint-plugin`) and `testingLibrary.configs['flat/react']`. Check the
exact flat-config export names against the installed plugin READMEs before writing it. Test callbacks passed to
`it(…)`/`describe(…)` already pass `explicit-function-return-type` (`allowTypedFunctionExpressions`), so no rule is
switched off.

## 9. Docs and CLAUDE.md

- **New `Docs/guides/testing/README.md`:**
  - where specs live and how they're named;
  - the explicit `vitest` imports;
  - what to test for each kind of code: slice as a reducer; component with `render`/`renderWithProviders`; queries by
    role first; `user` from the helper; API with `server.use`; E2E for critical flows only;
  - one store per test;
  - the commands.
- **`CLAUDE.md`:**
  - add the test commands;
  - change "Run lint and type-check yourself" to include `npm test`;
  - add a Testing row to the guides table.
- **`Docs/guides/README.md`:** add a Testing row.
- **`Docs/guides/general-guidelines/README.md`:**
  - add a row to the file-name table: Spec, `{source-file-name}.spec.ts(x)`, e.g. `button.component.spec.tsx` or
    `useClickAway.spec.ts`;
  - shared test helpers go in `src/test/` with plain kebab-case names.
- **`Docs/guides/getting-started/README.md`:**
  - update the scripts table;
  - add `npx playwright install chromium` to Install;
  - remove the test known gap.
- **`Docs/guides/feature`, `component`, `store-slice`:** add a one-line step, "add a spec next to it", linking to the
  Testing guide.
- **`Docs/rules/imports/README.md`:** the alias now lives in two places (`tsconfig.json` and `vite.config.mjs`, which
  Vitest reuses). Remove the jest row.
- **`Docs/rules/tsconfig/README.md`:** remove the jest known gap. Note that specs and `src/test/` are type-checked by
  the root config, and `e2e/` by `e2e/tsconfig.json`.
- **`Docs/rules/eslint/README.md`:** document the test block.
- **`Docs/TODO.yml`:** remove the "test setup missing" entry.
- **`Docs/plans/test-setup.md`:** save a copy of this plan, following the project convention for plans.

## Verification

1. `npm test`: all 4 spec files pass.
2. `npm run test:coverage` prints a text table and writes `coverage/index.html`.
3. `npx tsc -p tsconfig.json`: no errors beyond the 12 already listed in `Docs/TODO.yml`. New files add none.
4. `npm run lint`: no errors or warnings in new or changed files. The existing violations are still there, as tracked.
5. `npm run test:e2e:types` is clean, and `npm run test:e2e` starts the dev server and the smoke test passes.
6. Remove `server.use(…)` from the MSW smoke test once to confirm that an unhandled request fails the test, then put
   it back.

`npm run build` isn't used as a check, because it already stops at lint on the tracked violations.

## Changes made while implementing

- **jsdom is pinned to `^29`, not `^31`.** jsdom 30+ (and its `undici`) need Node 22.22.2+ / 24.15+. Node 22.13
  crashed every Vitest worker. jsdom 29 supports 22.13+. Move to jsdom 31 after upgrading Node.
- **MSW 3 renamed `onUnhandledRequest` to `onUnhandledFrame`.** `src/test/setup.ts` uses the new name.
- **jsdom enforces CORS on `XMLHttpRequest`**, which axios uses. A mocked cross-origin response without
  `Access-Control-Allow-Origin` turns into an axios `Network Error`. `server.spec.ts` uses same-origin URLs and
  has a test that records this.
- **`unstubEnvs: true`** was added to the Vitest config so `vi.stubEnv` (used in the side-menu spec) resets after
  each test.
- **`playwright.config.ts`** sets `workers` only on CI (conditional spread). `workers: undefined` fails
  `exactOptionalPropertyTypes`.
- **Verification step 6** (unhandled requests fail) is covered by a test in `server.spec.ts` that checks MSW's
  `onUnhandledFrame: 'error'`, instead of temporarily removing `server.use`.
