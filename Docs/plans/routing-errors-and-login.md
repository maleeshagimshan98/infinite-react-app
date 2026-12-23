# Routing, error pages, login and the 401 redirect (Docs/BACKLOG.yml lines 33–61)

## Context

The backlog's last block asks for an app error class, layout routes with `<Outlet>`, route error boundaries, a
not-found page, a login flow through the store, a redirect to login on HTTP 401, and thunks that use
`rejectWithValue` and `unwrap()`. Today every view wraps itself in `DefaultLayout`, the auth views ignore
`AuthLayout`, unknown URLs fall through to React Router's default error screen, and `LoginView` calls axios itself
and writes the token straight to localStorage. The Architecture and Feature guides mark "how a feature renders inside
the layout" and the API layer as TBD; this change settles the first and part of the second.

The router is **already in Data mode** (`createBrowserRouter` + `RouterProvider`). What changes is the route tree:
nested route objects using `Component`, `ErrorBoundary` and `children`.

Decisions from the Q&A:

| Topic              | Decision                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Error class        | `src/app/errors/infinite-react-app.error.ts`. New `.error.ts` suffix for error classes.                                                                                  |
| Per-view errors    | One shared `RouteError` component, set as every view route's `ErrorBoundary`. No per-view files.                                                                         |
| Not-found page     | Standalone (no layout), a `*` route beside `/` and `/auth`.                                                                                                              |
| Session state      | `IAuthUser` moves from `appData` to a new user slice: `currentUser`, `accessToken`, `refreshToken`, plus a nested `login`.                                               |
| `IAuthUser.name`   | Becomes optional. Login stores the id only.                                                                                                                              |
| Login scope        | Login thunk + `LoginForm` with `unwrap()`, shared axios client sending the token, tokens kept in localStorage. `LogoutView` keeps its own request, on the shared client. |
| HTTP client file   | `src/app/http/http-client.ts` (plain kebab-case, no suffix).                                                                                                             |
| Error page styling | Structure only (heading, message, link home, layout classes). Logged as waiting on `Docs/styling`.                                                                       |

Nothing is committed unless the user asks.

## Steps

### 1. App errors (`src/app/errors/`)

- `infinite-react-app.error.ts`: `class InfiniteReactAppError extends Error`, constructor `(message, options?: ErrorOptions)`,
  sets `name`. Base for every error the app throws.
- `http.error.ts`: `class HttpError extends InfiniteReactAppError` with `status?: number | undefined` (the HTTP status,
  or the reply's `code`). Thrown by the HTTP client and services.
- [main.tsx](src/main.tsx): `throw new InfiniteReactAppError("HTML element with the id 'app' is not found")`.
- Specs next to both (name, message, `instanceof`, `cause`, `status`).

### 2. Shared HTTP client (`src/app/http/http-client.ts`)

- `httpClient = axios.create({ baseURL: import.meta.env.VITE_API_URL })` (`VITE_API_URL` is already declared in
  `vite-env.d.ts`).
- `configureHttpClient({ getAccessToken, onUnauthorized })` stores two callbacks (defaults: no token, no-op). The
  client never imports the store or the router, which avoids an import cycle (store → slice → service → client).
- Request interceptor: adds `Authorization: Bearer {token}` when `getAccessToken()` returns one.
- Response interceptor: turns every failure into an `HttpError` (status, the server's `message` when it sends one,
  the axios error as `cause`). On status 401 it calls `onUnauthorized()` first.
- Check axios 1.x interceptor and header types with Context7 before writing it.
- Spec with MSW (relative URLs): the header is sent, a 401 calls `onUnauthorized` and rejects with `HttpError`
  status 401, a 500 doesn't call it.

### 3. User slice (`src/store/user/user-data.slice.ts`, slice `userdata`, registered as `userData`)

State (the user's shape):

```ts
export interface IAuthUser {
  id: string;
  name?: string | undefined;
} // moved from app-data.slice.ts
export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
export interface ILoginState {
  status: RequestStatus;
  error?: string | undefined;
}
export interface IUserDataState {
  currentUser?: IAuthUser | undefined;
  accessToken?: string | undefined;
  refreshToken?: string | undefined;
  login: ILoginState;
}
```

- **Initial state** is a lazy initializer (`initialState: () => …`), so each store, the test stores included, reads
  the stored session when it's created: `currentUser`, `accessToken`, `refreshToken` from localStorage, `login`
  `idle`.
- `user-session.utils.ts` beside it: `readStoredSession()`, `writeStoredSession()`, `removeStoredSession()`, one
  localStorage key (`session`, JSON), invalid JSON reads as no session.
- **`loginUser`** thunk, `createAsyncThunk<…, LoginCredentials, { rejectValue: string }>('userdata/loginUser', …)`:
  calls `userService.login`, writes the stored session, returns `{ currentUser: { id }, accessToken }`. On failure
  it `return rejectWithValue(message)`: 401 → "Invalid credentials", other `HttpError` → "Something went wrong.
  Please try again.", anything else → "Unexpected error occurred." (today's messages from `LoginView`).
- `extraReducers`: `pending` → `login.status = 'loading'`, `error` cleared; `fulfilled` → session stored,
  `'succeeded'`; `rejected` → `'failed'`, `error = action.payload ?? action.error.message`.
- **`clearSession`** reducer (clears `currentUser` and both tokens). Not exported on its own: callers use
  **`endSession()`**, a plain thunk that calls `removeStoredSession()` and dispatches `clearSession()`, so the store
  and localStorage can't drift apart. Needs an `AppThunk` type exported from `store.ts`.
- [store.ts](src/store/store.ts): register `userData`.
- [app-data.slice.ts](src/store/app/app-data.slice.ts): remove `IAuthUser` and `user`. Fix
  [app-data.slice.spec.ts](src/store/app/app-data.slice.spec.ts) ("no user" assertion moves to the new spec).
- `AppBar`, `Navbar`, `SideMenu`: read `state.userData.currentUser`, import `IAuthUser` from the user slice, and use
  `user?.name?.charAt(0)` now that the name is optional. Update
  [side-menu.component.spec.tsx](src/components/side-menu/side-menu.component.spec.tsx) to seed `userData`.
- `user-data.slice.spec.ts`: reducer on each lifecycle action; the whole thunk on a real store with MSW (success
  stores the session and localStorage; 401 → `failed`, "Invalid credentials"); `endSession` clears both. Spec for
  the utils too.

### 4. Auth service

- [user.service.ts](src/features/auth/api/user.service.ts) (empty today): `userService.login({ email, password })`
  posts to `/auth/login` on `httpClient`. A reply whose `status` isn't `'ok'` throws `HttpError` with its `code`.
  Returns `ILoginResult { id, token }` from `data[0]`.
- New `types/login-result.model.ts` (and the reply envelope type). The thunk's argument is
  `Pick<ILoginCredentials, 'email' | 'password'>`.

### 5. Login and logout views

- New feature component `features/auth/components/login-form/login-form.component.tsx` (`LoginForm`, written with
  the `/component` skill). It takes over the form, its `useState` and the submit handler from `LoginView`, markup
  unchanged. `handleSubmit`:
  - empty email **or** password → toast (today's check uses `&&`, a bug);
  - `await dispatch(loginUser(credentials)).unwrap()`, then `navigate(redirectPath, { replace: true })`;
  - `catch`: toast the rejected message (`typeof error === 'string'`), else "Unexpected error occurred.".
  - The 3-second delay and the success toast go: the toast container unmounts with the view on navigation.
  - `redirectPath` comes from `getRedirectPath(location.state)` in `features/auth/utils/login-redirect.utils.ts`:
    the `from` path the 401 redirect saved, if it's an in-app path outside `/auth`, else `/`.
- [login.view.tsx](src/features/auth/views/login.view.tsx): keeps `Page`, `ToastContainer`, the card and heading,
  renders `<LoginForm />`. No axios.
- [logout.view.tsx](src/features/auth/views/logout.view.tsx): `httpClient.get('/auth/logout')` (token added by the
  client), and on 204 `dispatch(endSession())` instead of the localStorage calls. Otherwise as today.
- Specs: `LoginForm` (success navigates to `/` or the saved path; 401 shows "Invalid credentials"); the redirect
  utils.

### 6. Wire the token and the 401 redirect (`src/main.tsx`)

```ts
configureHttpClient({
  getAccessToken: () => store.getState().userData.accessToken,
  onUnauthorized: () => {
    const { pathname } = router.state.location;
    if (pathname.startsWith('/auth')) return; // a failed login, or already signing in
    store.dispatch(endSession());
    void router.navigate('/auth/login', { replace: true, state: { from: pathname } });
  },
});
```

main.tsx is the composition root, the one module that may import both the store and the router.

### 7. Layouts render routes through `<Outlet />`

- [default.layout.tsx](src/layouts/default.layout.tsx): `<main>` renders `<Outlet />`. Drop `children` and
  `DefaultLayoutProps`.
- [auth.layout.tsx](src/layouts/auth.layout.tsx): `<Outlet />` in its div. Drop `children` and the props type. The
  auth views now sit inside it, so its `bg-teal-500` (already in the raw-palette backlog entry) shows behind them.
- [home.view.tsx](src/features/home/views/home.view.tsx), [test.view.tsx](src/features/home/views/test.view.tsx):
  drop `DefaultLayout`.

### 8. Error components

- Shared `src/components/route-error/route-error.component.tsx` (`RouteError`, shared kind: it uses
  `useRouteError`). Shows a heading, a message and a link home. `route-error.utils.ts` beside it:
  `getRouteErrorMessage(error: unknown)`: a route error response → its status text; an `InfiniteReactAppError` → its
  message; anything else → a generic message.
- New feature `src/features/app/` with only the folders it uses (`views/`, `routes/`):
  - `views/app-error.view.tsx`: `AppErrorView`, the global error page. `Page` with no title, renders `RouteError`
    full-page.
  - `views/not-found.view.tsx`: `NotFoundView`. `Page` with no title, "Page not found", link home.
  - `views/index.ts`, `routes/app.route.tsx`, `routes/index.ts`. `app.route.tsx` exports
    `createRootRoute(children)`, returning `{ ErrorBoundary: AppErrorView, children: [...children, { path: '*', Component: NotFoundView }] }`,
    so only the app feature's routes import its views.
- All three: structure and layout classes only.
- Specs: `RouteError` (a throwing route shows its message; an `InfiniteReactAppError`; a 404 response),
  `AppErrorView`, `NotFoundView`.

### 9. The route tree

[routes.tsx](src/routes/routes.tsx), exporting `routes` as well as `router` (specs need it):

```ts
export const routes: RouteObject[] = [
  createRootRoute([
    { path: '/', Component: DefaultLayout, children: homeRoutes },
    { path: '/auth', Component: AuthLayout, children: authRoutes },
  ]),
];
```

- [home.route.tsx](src/features/home/routes/home.route.tsx): `{ index: true, Component: HomeView }`,
  `{ path: 'test', … }`, `{ path: 'under-construction', Component: PageUnderConstruction }`, each with
  `ErrorBoundary: RouteError`. No `DefaultLayout` import.
- [auth.route.tsx](src/features/auth/routes/auth.route.tsx): relative paths (`login`, `logout`, `signup`,
  `forgotPw`, `verifyCode`, `resetPw`), each with `ErrorBoundary: RouteError`, plus
  `{ index: true, element: <Navigate to="login" replace /> }` so `/auth` alone doesn't render an empty layout.
  URLs stay the same.

### 10. Test support

- [test-utils.tsx](src/test/test-utils.tsx): add `renderRoutesWithProviders(routes, { initialEntries, preloadedState, store })`:
  Redux `Provider` + `RouterProvider` over `createMemoryRouter`. Returns `store`, `user`, `router` and the queries.
  (`RouterProvider` can't sit inside `renderWithProviders`' `MemoryRouter`.)
- [setup.ts](src/test/setup.ts): `localStorage.clear()` after each test, now that the session is stored there.
- Specs that render a throwing route silence `console.error` with `vi.spyOn(...).mockImplementation`.
- [default.layout.spec.tsx](src/layouts/default.layout.spec.tsx): render the layout as a route with a child
  instead of passing children. New `auth.layout.spec.tsx`.
- New `src/routes/routes.spec.tsx`: `/` shows Home inside `main`; `/auth` lands on the login form; `/nope` shows
  "Page not found" without the side menu.
- New `e2e/not-found.spec.ts`. `home.spec.ts` and `under-construction.spec.ts` stay as they are.

### 11. Docs, skills and agent (each skill changes with its guide, per CLAUDE.md)

- [CLAUDE.md](CLAUDE.md): render tree (root route with error boundary → layout routes → `<Outlet />` → view),
  `src/app` in the app-wide folder list, `.error.ts` in the suffix list, thunks use `rejectWithValue` and
  components `unwrap()`.
- [Architecture](Docs/guides/architecture/README.md): render tree without the "Current state" note; fill "How a
  feature renders inside the layout"; folder map rows for `app/` (errors, HTTP client) and `features/app`; data
  flow rows for the session (login, `endSession`) and the 401 redirect.
- [Feature guide](Docs/guides/feature/README.md) + [feature SKILL.md](.claude/skills/feature/SKILL.md) +
  [examples.md](.claude/skills/feature/examples.md): views without `DefaultLayout`; the Layout TBD bullet becomes
  the rule; Routes section (relative paths, `ErrorBoundary: RouteError`, which layout's `children` they spread
  into); services call `httpClient`; thunk examples use `rejectWithValue`; the component example `unwrap()`s and
  acts on the result.
- [Store slice guide](Docs/guides/store-slice/README.md) + [store-slice SKILL.md](.claude/skills/store-slice/SKILL.md)
  - its examples.md: `rejectWithValue` with a typed `rejectValue` is the rule, `rejected` stores `status` and the
    message, components call `unwrap()`; `appData` table without `user`; `store/user` section marked as existing,
    with its state and actions tables.
- [General guidelines](Docs/guides/general-guidelines/README.md) and the suffix lists copied in all four skills and
  [code-reviewer.md](.claude/agents/code-reviewer.md): `.error.ts` row; files in `src/app/` without a matching suffix
  are plain kebab-case (`http-client.ts`).
- [Testing guide](Docs/guides/testing/README.md) + the component/hook skill copies it mirrors:
  `renderRoutesWithProviders`, error boundary specs, localStorage reset.
- [Component guide](Docs/guides/component/README.md) Existing components: add `RouteError`.
  [App components guide](Docs/guides/app-components/README.md): the `PageUnderConstruction` example becomes a route
  child.
- `.env.example`: add `VITE_API_URL=http://localhost:3000/api/v1`, and append the same line to the local `.env` if
  it isn't there (today's URL, so login keeps working).

### 12. Backlog and plan

- `Docs/BACKLOG.yml`: remove the implemented block (lines 33–61). Add:
  - the error pages and `RouteError` are unstyled until `Docs/styling` decides error and empty states;
  - `LogoutView` calls the API and changes the session itself (a view changing state); a `logoutUser` thunk and a
    feature component would follow the guides;
  - the signup, forgot-password and reset-password views still call axios with hard-coded
    `http://localhost:3000` URLs instead of a service on `httpClient`;
  - the 401 handler in `main.tsx` has no automated test (main.tsx is outside coverage).
- Save this plan as `Docs/plans/routing-errors-and-login.md`.

## Verification

1. `npm run lint`: only the 4 known `no-unknown-classes` errors.
2. `npx tsc -p tsconfig.json`: only the known `generic-table.component.tsx:45` error.
3. `npm test`: all specs pass, the new ones included.
4. `npm run test:e2e:types` clean; `npm run test:e2e` passes `home`, `under-construction` and `not-found`.
5. `npx prettier --check` on every changed file.
6. `npm run dev`:
   - `/` and `/test` show the side menu and app bar once (no double layout); `/auth/login` shows inside
     `AuthLayout`; `/auth` goes to `/auth/login`; `/nope` shows "Page not found" with no layout.
   - A view that throws (temporarily) shows `RouteError` inside the layout.
   - With the API at `VITE_API_URL` running: logging in lands on `/`, the side menu offers Logout, a reload stays
     signed in, and a request answered with 401 outside `/auth` sends you to `/auth/login` and back after signing
     in. With the API down, a login attempt shows the "Something went wrong" toast.

## Changes made while implementing

- **Built on another session's user slice.** While this plan was being written, another session added
  `src/store/user/user.slice.ts`, registered as `state.user`: `IUserState` with `currentUser: IAuthUser | null`
  (`name` required), `accessToken` and `refreshToken` as `''` when empty, and the actions `setCurrentUser`,
  `setAccessToken`, `setRefreshToken` and `logOutUser`. The user chose to keep it. This change adds the `login:
ILoginState` field and the `loginUser` thunk (type `'user/loginUser'`) to it, instead of the plan's `userData`
  slice. `IAuthUser.name` stays required; `loginUser` stores `name: ''`.
- **Memory only.** That session's decision stands: nothing writes the session to localStorage, and a reload logs
  the user out. So there's no `user-session.utils.ts`, no lazy initial state, no `endSession` thunk and no
  `AppThunk` type. `LogoutView` and the 401 handler dispatch `logOutUser()`. `setup.ts` resets the HTTP client's
  configuration after each test instead of clearing localStorage.
- `httpClient` reads `VITE_API_URL` on each request (not in `axios.create`), so specs can stub it.
- `LogoutView`'s spec configures the client with the store's token, as `main.tsx` does.
- `.env` already had `VITE_API_URL`; `.env.example` had it too, so only its comment changed.
- `/auth` alone redirects to `/auth/login` (an `index` route with `<Navigate>`).
- `AppErrorView` renders `RouteError` in a full-page `main`, so there's one error message helper
  (`route-error.utils.ts`).
- Docs: CLAUDE.md, the Architecture, Feature, Store slice, General guidelines, Testing, Component and App
  components guides, the feature, store-slice and component skills (with their examples), the code-reviewer agent
  and `.env.example`. The hook skill needed no change.
- Backlog: removed the implemented block and the "LoginView dispatches setCurrentUser itself" entry; logged the
  unstyled error pages, `LogoutView` changing state, the auth views still on raw axios, the untested 401 handler in
  `main.tsx`, and the user slice importing the auth feature's service.
- Results: `npm test` 90 of 90; `npm run test:e2e` 3 of 3 (`home`, `under-construction`, `not-found`);
  `test:e2e:types` clean; lint shows only the 2 known `search-bar` errors; `tsc` only the known
  `generic-table.component.tsx:45` error.
