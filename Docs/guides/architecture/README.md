# Architecture

React 19 · React Router 7 · Redux Toolkit · Tailwind CSS 4 + daisyUI · Vite

## Render tree

```text
App                           src/main.tsx
└─ AppProvider                src/providers/app: wraps every global provider
   └─ RouterProvider          a data router, built in src/routes/routes.tsx
      └─ Root route           features/app: ErrorBoundary AppErrorView; `*` → NotFoundView (no layout)
         ├─ /      DefaultLayout   src/layouts: SideMenu, AppBar, <Outlet /> in main
         │  └─ view routes         features/home/routes, …: the view (wrapped in Page), ErrorBoundary RouteError
         └─ /auth  AuthLayout      src/layouts: <Outlet /> only
            └─ view routes         features/auth/routes: the view (wrapped in Page), ErrorBoundary RouteError
```

See [How a feature renders inside the layout](#how-a-feature-renders-inside-the-layout).

## Entry point

`src/main.tsx` mounts on `#app` in `index.html` and renders:

```tsx
<AppProvider>
  <RouterProvider router={router} />
</AppProvider>
```

`AppProvider` currently wraps the Redux `<Provider>`. New global providers are added there.

Before rendering, `main.tsx` configures the HTTP client (`configureHttpClient` from `@/app/http/http-client`): it
sends `state.user.accessToken` with every request, and on a 401 it logs the user out and opens the login page (see
[How data moves](#how-data-moves)). `main.tsx` is the one module that imports both the store and the router, so the client
doesn't, which would make an import cycle.

## Folder map (`src/`)

| Folder                | Contains                                                                                                                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/`                | App-level code that isn't UI: error classes in `errors/` (`InfiniteReactAppError`, the base of every error the app throws, and `HttpError`), and the shared axios instance in `http/http-client.ts` (`httpClient`, which every service calls).                      |
| `assets/`             | `images/`, `videos/`                                                                                                                                                                                                                                                |
| `components/`         | App-wide reusable and shared components used across features, one `{component-name}/` folder each. See the [Component guide](../component/README.md).                                                                                                               |
| `components/_app/`    | Components that wrap app-level state changes: current user, access/refresh tokens, side drawer, modals, overlays, API calls. `_app` components always live here, never in a feature. See the [App components guide](../app-components/README.md).                   |
| `store/`              | App-wide Redux store (`store.ts`) and slices: `app/` (app data), `user/` (user data).                                                                                                                                                                               |
| `styles/`             | Application CSS. `styles/css/styles.css` is the Tailwind entry.                                                                                                                                                                                                     |
| `layouts/`            | Main application layouts.                                                                                                                                                                                                                                           |
| `routes/`             | `routes.tsx` builds the route tree and the router: the root route, the layout routes, and each feature's routes from its `routes/index.ts` (feature route files are `{route-name}.route.tsx`).                                                                      |
| `providers/`          | `index.ts`, `app/` (wraps all providers), and one folder per provider: `{provider}.context.ts`, `{provider}.provider.tsx`, `use{Provider}.ts`.                                                                                                                      |
| `hooks/`              | App-wide hooks the app writes, one `use{HookName}.ts` file each (`useAppDispatch.ts`, `useAppSelector.ts`: the typed Redux hooks). Library hooks are imported from `@uidotdev/usehooks` instead. See the [Hook guide](../hook/README.md).                           |
| `lib/`                | Shared TypeScript code that isn't an npm dependency.                                                                                                                                                                                                                |
| `mocks/`              | The mock API built from a Postman collection: `handlers.ts` merges every feature's `{service-name}.handlers.ts`, and `browser.ts` serves them under `npm run dev:mock`. Created when an API is first mocked. See the [Mock server guide](../mock-server/README.md). |
| `features/{feature}/` | Everything one feature needs. See the [Feature guide](../feature/README.md). `features/app/` holds the app's own pages: the global error page and the not-found page, with the root route.                                                                          |

`public/` holds publicly served files (favicon, `robots.txt`), and `mockServiceWorker.js` once an API is mocked
(generated by `msw init`, never edited).

## Data flow

### Where state lives

Put each piece of state in the narrowest place that every reader can reach:

| State                                                                     | Where                                            | Read / change with                                  |
| ------------------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------- |
| Data many features read: app bar, side drawer, overlay, user, modals      | App-wide Redux slice, `src/store/{slice}/`       | `useAppSelector` / `useAppDispatch` + slice actions |
| One domain's data (orders, cart, settings)                                | Feature Redux slice, `features/{feature}/store/` | `useAppSelector` / `useAppDispatch` + slice actions |
| State shared by components in one subtree of a feature (a form, a wizard) | Feature context, `features/{feature}/context/`   | the context's provider hook, `use{Name}()`          |
| State only one component uses (an input's text, a hover)                  | `useState` in that component                     | the `useState` pair                                 |

- Components that change app-level state, directly or as a side effect, use the app-wide slice actions or wrap an
  `_app` component (see the [App components guide](../app-components/README.md)).
- Contexts are read through their provider hook, never with `useContext` directly. See
  [Provider hooks](../hook/README.md#provider-hooks).
- Which slice a piece of state goes in, and its shape, is the user's decision. See the
  [Store slice guide](../store-slice/README.md).

### How data moves

```text
AppProvider                     <Provider store={store}>: the store is available to the whole tree
└─ Router → View → components
   │
   ├─ read:   useAppSelector((state) => state.appData.…)    subscribes to that value
   └─ write:  dispatch(sliceAction(payload))                via useAppDispatch
                │
                ▼
          slice reducer updates the store
                │
                ▼
          every component whose selected value changed re-renders
```

Flows in the app today:

| Flow          | Writer                                                                                           | Store field                                          | Readers                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| App bar title | `Page` dispatches `setAppBarTitle(appBarTitle)`                                                  | `appData.appBar.title`                               | `AppBar` shows it                                                                                     |
| Side drawer   | `AppBar`'s toggle dispatches `setSideDrawerOpen()` / `setSideDrawerClose()`                      | `appData.sideDrawer.isOpen`                          | `SideDrawer` opens and closes its panel with it; `DefaultLayout` blocks the page while it overlays it |
| Logging in    | `LoginForm` dispatches the `loginUser` thunk and `unwrap()`s it                                  | `user.currentUser`, `user.accessToken`, `user.login` | `AppBar`, `Navbar`, `SideMenu`; `httpClient` sends the token                                          |
| Logging out   | `LogoutView` dispatches `logOutUser()` after the API call; so does the 401 handler in `main.tsx` | `user` back to its initial state                     | the same                                                                                              |

The session lives in memory only: nothing writes it to localStorage, so reloading the page logs the user out.

**A 401 outside `/auth`** means the session is over. `httpClient` calls the handler `main.tsx` gave it, which
dispatches `logOutUser()` and navigates to `/auth/login` with the page the user was on as `state.from`. After the
next login, `LoginForm` opens that page again. On an `/auth` page a 401 is a failed login, and nothing happens
besides the request's own error.

A feature context works the same way inside its subtree: the provider owns the state, and components below it read
and change it through the provider hook.

Server data follows the same cycle through a thunk: a feature component dispatches it, the thunk calls the feature's
service, and the slice stores the result from the thunk's `fulfilled` action. See
[How and when state changes](../feature/README.md#how-and-when-state-changes) in the Feature guide.

## How a feature renders inside the layout

The router is a data router (`createBrowserRouter`), built from nested route objects in `src/routes/routes.tsx`:

```ts
export const routes: RouteObject[] = [
  createRootRoute([
    { path: '/', Component: DefaultLayout, children: homeRoutes },
    { path: '/auth', Component: AuthLayout, children: authRoutes },
  ]),
];
```

- **Layouts are routes.** A layout renders the matching child route with `<Outlet />`. Views never wrap themselves in
  a layout.
- **A feature's routes are children of one layout route.** Their paths are relative to it (`'test'`, `'login'`, an
  `index` route for the layout's own path). A new feature's routes are spread into the `children` of the layout they
  belong to.
- **Each view route sets `ErrorBoundary: RouteError`** (`@/components/route-error/route-error.component`). An error a
  view throws then shows inside the layout, and the side menu and app bar stay.
- **The root route** (`createRootRoute` in `features/app/routes`) has no path. Its `ErrorBoundary` is
  `AppErrorView`, which catches what no route below catches, a layout's own errors included. It adds a `*` route,
  `NotFoundView`, outside every layout, so an unknown URL reads the same for signed-out users.
- Server data still goes through thunks, not route loaders or actions.
