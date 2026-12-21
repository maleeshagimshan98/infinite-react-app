# Architecture

React 19 · React Router 7 · Redux Toolkit · Tailwind CSS 4 + daisyUI · Vite

## Render tree (target)

```text
App                         src/main.tsx
└─ AppProvider              src/providers/app: wraps every global provider
   └─ Router                src/routes/routes.tsx
      └─ Routes             merged from features/{feature}/routes
         └─ Layout          src/layouts
            ├─ SideMenu
            └─ ViewComponent  features/{feature}/views (wrapped in Page)
```

**Current state:** routes render views directly, and each view wraps itself in a layout
(`<DefaultLayout><Page>…</Page></DefaultLayout>`, see `features/home/views/home.view.tsx`). Making the layout part of
the route tree instead is **TBD** (see "How a feature renders inside the layout").

## Entry point

`src/main.tsx` mounts on `#app` in `index.html` and renders:

```tsx
<AppProvider>
  <RouterProvider router={router} />
</AppProvider>
```

`AppProvider` currently wraps the Redux `<Provider>`. New global providers are added there.

## Folder map (`src/`)

| Folder                | Contains                                                                                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `assets/`             | `images/`, `videos/`                                                                                                                                                                                                                              |
| `components/`         | App-wide reusable and shared components used across features, one `{component-name}/` folder each. See the [Component guide](../component/README.md).                                                                                             |
| `components/_app/`    | Components that wrap app-level state changes: current user, access/refresh tokens, side drawer, modals, overlays, API calls. `_app` components always live here, never in a feature. See the [App components guide](../app-components/README.md). |
| `store/`              | App-wide Redux store (`store.ts`) and slices: `app/` (app data), `user/` (user data).                                                                                                                                                             |
| `styles/`             | Application CSS. `styles/css/styles.css` is the Tailwind entry.                                                                                                                                                                                   |
| `layouts/`            | Main application layouts.                                                                                                                                                                                                                         |
| `routes/`             | `routes.tsx` builds the router from each feature's `routes/index.ts` (feature route files are `{route-name}.route.tsx`).                                                                                                                          |
| `providers/`          | `index.ts`, `app/` (wraps all providers), and one folder per provider: `{provider}.context.ts`, `{provider}.provider.tsx`, `use{Provider}.ts`.                                                                                                    |
| `hooks/`              | App-wide hooks the app writes, one `use{HookName}.ts` file each (`useAppDispatch.ts`, `useAppSelector.ts`: the typed Redux hooks). Library hooks are imported from `@uidotdev/usehooks` instead. See the [Hook guide](../hook/README.md).         |
| `lib/`                | Shared TypeScript code that isn't an npm dependency.                                                                                                                                                                                              |
| `features/{feature}/` | Everything one feature needs. See the [Feature guide](../feature/README.md).                                                                                                                                                                      |

`public/` holds publicly served files (favicon, `robots.txt`).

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

Two flows in the app today:

| Flow          | Writer                                                                      | Store field                 | Readers                                                                                               |
| ------------- | --------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------- |
| App bar title | `Page` dispatches `setAppBarTitle(appBarTitle)`                             | `appData.appBar.title`      | `AppBar` shows it                                                                                     |
| Side drawer   | `AppBar`'s toggle dispatches `setSideDrawerOpen()` / `setSideDrawerClose()` | `appData.sideDrawer.isOpen` | `SideDrawer` opens and closes its panel with it; `DefaultLayout` blocks the page while it overlays it |

A feature context works the same way inside its subtree: the provider owns the state, and components below it read
and change it through the provider hook.

Server data follows the same cycle through a thunk: a feature component dispatches it, the thunk calls the feature's
service, and the slice stores the result from the thunk's `fulfilled` action. See
[How and when state changes](../feature/README.md#how-and-when-state-changes) in the Feature guide.

## How a feature renders inside the layout

**TBD.** Options to decide with the user: a layout route with `<Outlet />` in the router, or each view
wrapping itself in a layout as today.
