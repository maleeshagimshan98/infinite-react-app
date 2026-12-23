---
name: feature
description: Design and build a feature under src/features/{feature} - write its design to Docs/plans/{feature}.md, confirm it with the user, then build its types, service, slice, logic, components, views, routes and tests in that order, handing each component, hook and slice to its own skill.
when_to_use: The user asks for a new feature, page, view, route or domain area (orders, cart, settings, profile), or for a change that spans several layers of one feature (its state, components and views together).
argument-hint: '[feature name and what it does]'
---

# Feature

Design and build one feature. The request: $ARGUMENTS

A feature is a self-contained part of the app (`auth`, `home`) under `src/features/{feature}/`. Design it with the
user first; write code only after they've confirmed the design.

## 1. Design it, without code

1. **Read what exists:** `src/features/*/`, `src/routes/routes.tsx`, `src/store/store.ts`, `src/components/*/` and
   `src/components/_app/*/`. Note what can be reused. The files listed in `Docs/BACKLOG.yml` don't follow these
   rules yet: don't copy their patterns.
2. **Write the design** to `Docs/plans/{feature}.md`, from [design-template.md](design-template.md). Fill in every
   section from the request; mark what you don't know as a question for the user.
3. **Fill in State with the narrowest place** every reader can reach:

   | State                                                                   | Where                                              |
   | ----------------------------------------------------------------------- | -------------------------------------------------- |
   | Data many features read: app bar, side drawer, overlay, user, modals    | App-wide slice, `src/store/{slice}/`               |
   | One domain's data (orders, cart, settings)                              | Feature slice, `src/features/{feature}/store/`     |
   | State shared by components in one subtree of a view (filters, a wizard) | Feature context, `src/features/{feature}/context/` |
   | State only one component uses (an input's text, a dropdown being open)  | `useState` in that component                       |

   Don't store derived data: store what the server or the user gave you, and compute the rest while rendering.

## 2. Confirm it with the user

Go through the design with the user before writing code. Ask with `AskUserQuestion` (up to four questions per call,
as many calls as needed), with your recommendation first. Skip what the request already answers, and say what you
took from it.

**Inputs**

1. **Name and description** of the feature (the folder is the kebab-case name).
2. **Pages:** each view (`{ViewName}View`), its route path and its `Page` title.
3. **Sections and components** of each page, and which existing components are reused.
4. **Slices:** whether the feature needs its own slice (it usually does when it touches a major domain area), the
   slice's state shape and the actions and thunks it needs. **The user defines every state shape. Never invent
   one.**
5. **Hooks, contexts and providers**, and each context value's fields (that's state too).
6. **Visual decisions:** read `Docs/styling/README.md`, and ask about every `_TBD_` row the pages need.
7. **The main flow** that the E2E test will walk through.

**Open decisions: ask before relying on them**

- **The layout** of the feature's pages: which layout route (`DefaultLayout` at `/`, `AuthLayout` at `/auth`) its
  routes go under, if the request doesn't say.
- **`api/base/`.** Services call `httpClient`; what a feature's own `api/base/` would add on top isn't decided. Ask
  before writing one.
- **Modals.** Modal state belongs in the modal manager slice, whose shape and actions aren't confirmed yet.
- **The back button.** `Page` should hide active modals when it's pressed. That action doesn't exist yet.

**Permissions: always ask first**

- Moving another feature's component to `src/components` because this feature needs it (a file move). A feature
  never imports another feature's components.
- Changing a component, slice or route that other code uses. List the callers.
- A new app-wide slice, field or action, or a provider in `AppProvider`.
- A new dependency, a config change, or turning off a lint or type rule.

Record the user's answers in the plan file, then build.

## 3. Build it, in this order

```text
1. Folders      the tree below, a .gitkeep in each empty folder
2. Types        types/{name}.model.ts
3. Service      api/{service-name}.service.ts, calling httpClient
4. Slice        store/{store-name}.slice.ts + its thunks      → use the store-slice skill
5. Logic        utils/{name}.utils.ts; hooks/; context/       → use the hook skill for hooks and contexts
6. Components   components/{component-name}/, bottom-up       → use the component skill
7. View         views/{view-name}.view.tsx + views/index.ts
8. Route        routes/{route-name}.route.tsx + routes/index.ts, spread into a layout route's children
9. Tests        a spec next to each file, one E2E test for the main flow
```

```text
src/features/{feature}/
├─ api/
│  ├─ errors/       {name}.error.ts: the feature's error classes, extending InfiniteReactAppError
│  ├─ base/         TBD: request logic of the feature's own (httpClient covers the app-wide part)
│  ├─ {service-name}.service.ts
│  ├─ {service-name}.handlers.ts the service's mock API handlers, from a Postman collection (mock-server skill)
│  └─ {service-name}.fixtures.ts the mock API's data: the collection's saved examples
├─ hooks/           feature-only hooks, one per use{HookName}.ts file
├─ context/         feature-only contexts and providers
├─ store/           domain slices and their thunks
├─ types/           {name}.model.ts: interfaces, classes and helper types
├─ utils/           {name}.utils.ts: pure helper functions
├─ components/      components only this feature uses, one {component-name}/ folder each
├─ views/           {view-name}.view.tsx page components, re-exported from index.ts
└─ routes/          {route-name}.route.tsx files, re-exported from index.ts
```

Templates for the types, utils, view, route and E2E test are in [examples.md](examples.md).

### Every file

- It starts with the copyright header, exactly:

  ```ts
  /**
   * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
   */
  ```

- Imports from `src` use `@/…`, never a relative path. Type-only imports use `import type`. Never `any`. Every
  function has a return type (a `React.FC`-typed const counts).
- Folders are kebab-case. Files are kebab-case with a suffix: `.model.ts`, `.service.ts`, `.slice.ts`, `.utils.ts`,
  `.context.ts`, `.provider.tsx`, `.component.tsx`, `.view.tsx`, `.route.tsx`, `.error.ts` (error classes),
  `.handlers.ts` and `.fixtures.ts` (the mock API's handlers and data, beside their service). Hooks are
  `use{HookName}.ts`.
- **Services** call the API through `httpClient` (`@/app/http/http-client`): paths relative to `VITE_API_URL`, the
  access token sent, every failure rejected as an `HttpError` (`@/app/errors/http.error`) with the HTTP status.

### Where the logic goes

| Logic                                            | Where                                     |
| ------------------------------------------------ | ----------------------------------------- |
| Calculations, filtering, formatting, validation  | Pure functions in `utils/{name}.utils.ts` |
| HTTP requests                                    | `api/{service-name}.service.ts`           |
| Async workflows: send a request, store the reply | Thunks in the slice                       |
| How state changes in response to an action       | Reducers in the slice                     |
| Stateful logic several components reuse          | `hooks/use{HookName}.ts`                  |
| State shared by one subtree of a view            | `context/`                                |
| What to render                                   | Components                                |

Keep `utils` functions pure: data in, data out, no React and no store.

### The layers

```text
Route                          /orders
└─ View                        OrderListView, wrapped in Page
   ├─ section                  one part of the page: a <section> or <div>, not a component
   │  └─ feature components    read and change state
   │     └─ src/components     app-wide reusable and shared: feature data in through props, on{Event} out
   └─ section …
```

| Layer                         | Does                                                                                                                                                          | Never                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| View                          | Composes the page from sections. Sets the app bar title through `Page`, reads route params (`useParams`), mounts feature providers, may read the store.       | Changes state. Feature components do that.                                |
| Section                       | Groups the components that serve one part of the page (a summary, the filters, a table).                                                                      | Holds state or logic of its own.                                          |
| Feature component (and child) | Renders one part of a section. May read state (`useAppSelector`, a feature context's hook) and change it (dispatch actions and thunks, call context setters). | Fetches data the store keeps by calling a service. It dispatches a thunk. |
| App-wide reusable and shared  | Reusable building blocks and app-wide behaviour, from `src/components`.                                                                                       | Reads or changes feature state. Feature data reaches them through props.  |
| `_app`                        | Wraps app-level state: user, tokens, side drawer, modals, overlays. Always in `src/components/_app/`.                                                         | Lives in a feature.                                                       |

Components import one way: view → feature → shared → `_app` → reusable.

### Views and the `Page` wrapper

- A route renders exactly **one** view, named `{ViewName}View` (`OrderListView`), in `views/{view-name}.view.tsx`
  (`order-list.view.tsx`), exported from `views/index.ts`. Only the feature's routes import it.
- The view groups components into **sections**: a `<section>` with an `aria-label` or a heading for a part a user
  would name (assistive tech lists it as a region), or a plain `<div>` when the grouping is only for layout. A
  section is markup in the view, not a component or a file.
- Every main view wraps its content in `Page` (`@/components/_app/page/page.component`): one outer `Page` per view,
  with the view's `appBarTitle`. A view never wraps itself in a layout: the layout route renders it through
  `<Outlet />`.
- A **child `Page`** inside the view wraps a full-page overlay. With an `appBarTitle` it sets the app bar title;
  without one the title stays as it is.
- Wrap a feature provider around only the sections that share its state.
- A view reads route params with `useParams` and passes them down as props (`<OrderDetails orderId={orderId} />`).
- A view may read the store. Changing state happens in its feature components.

### Routes

- The router is a data router. `routes/{route-name}.route.tsx` exports `{feature}Routes: RouteObject[]`: paths
  relative to the layout route (`'orders'`, `'orders/:orderId'`, `index: true` for the layout's own path), the view
  as `Component`, and `ErrorBoundary: RouteError` (`@/components/route-error/route-error.component`) on every view
  route, so an error shows inside the layout.
- `routes/index.ts` re-exports them, and `src/routes/routes.tsx` spreads them into the `children` of their layout
  route: `{ path: '/', Component: DefaultLayout, children: [...homeRoutes, ...ordersRoutes] }`. The root route
  around the layouts (`createRootRoute`, `features/app`) catches what no route catches and renders the not-found
  page; leave it as it is.
- Import from a folder's `index.ts` where one exists (`@/features/orders/views`, `@/features/orders/routes`).
- Server data goes through thunks, not route loaders or actions.

### How and when state changes

State changes at these moments only:

| When                                                   | Where                                 | How                                                                                     |
| ------------------------------------------------------ | ------------------------------------- | --------------------------------------------------------------------------------------- |
| A component mounts, or a value it depends on changes   | Feature component                     | `useEffect` dispatches a fetch thunk. List every value it uses in the dependency array. |
| The user does something                                | Feature component                     | A `handle{Event}` function dispatches an action or thunk, or calls a context setter.    |
| A child or `src/components` component reports an event | The feature component that renders it | Passes its `handle{Event}` as the `on{Event}` prop.                                     |
| A request settles                                      | The slice's `extraReducers`           | `pending`, `fulfilled` and `rejected` update the slice.                                 |
| A component needs a request's outcome                  | The component that dispatched it      | Its `handle{Event}` awaits `dispatch(thunk(arg)).unwrap()` and catches the message.     |
| A view renders                                         | `Page`                                | Sets the app bar title from `appBarTitle`, unless it's `''`.                            |

- **Never change state while rendering.** No dispatch or setter call in a component's body: do it in an effect or
  an event handler. (`Page` does it today; that's a known gap, not a pattern.)
- **Reducers are pure.** No HTTP, timers or random ids. Side effects go in thunks.
- **One meaningful action** beats several setters dispatched together.
- **Components from `src/components` never change feature state.** They report through `on{Event}`, and a feature
  component decides what changes.
- **Server data the store keeps goes through a thunk.** Only a one-off request whose result one component needs may
  call the service directly, keeping the answer in that component's `useState`.
- **Thunks return `rejectWithValue(message)` on failure**, and the slice stores the request's `status` and `error`.
  A component that must act on the outcome (navigate, toast) calls `unwrap()` on the dispatch.
- **Skip a fetch when the data is already there** with the thunk's `condition` option.

## 4. Test it

A spec sits next to each file (`order-filter.utils.ts` → `order-filter.utils.spec.ts`), starts with the copyright
header and imports the test API from `vitest` explicitly.

| What                                                                                  | How                                                                                                        |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Slice reducers and thunks                                                             | Run the reducer on the thunk's lifecycle actions, and dispatch the whole thunk to a real store with MSW.   |
| `utils` functions                                                                     | Call them with plain data.                                                                                 |
| Components that use no store, router or context                                       | `render` from `@testing-library/react`.                                                                    |
| Components and views that use the store, router or a context                          | `renderWithProviders` from `@/test/test-utils`, inside the real feature provider, with MSW answering HTTP. |
| Routes, and components that need a data router (`location.state`, an `ErrorBoundary`) | `renderRoutesWithProviders(routes, { initialEntries })` from `@/test/test-utils`.                          |
| The feature's main flow                                                               | One Playwright test in `e2e/{feature}.spec.ts`.                                                            |

- Register the feature's slice in `src/store/store.ts` before `preloadedState` can seed it.
- Mock HTTP with MSW (`server.use(…)`, `server` from `@/test/msw/server`), never by mocking axios.
- Once the API is mocked from a Postman collection (the `mock-server` skill), every spec starts with its handlers
  (`src/mocks/handlers.ts`). Override one with a scenario (`server.use(orderScenarios.fetchOrdersServerError)`) or an
  inline handler, and compare results with the fixtures (`fetchOrdersSuccess`).
- E2E specs test the running app, so they never import from `src/`. Keep them few: one per critical flow.

## 5. Check and record

Run all three:

```bash
npm run lint
npx tsc -p tsconfig.json
npm test
```

- Nothing new may appear beyond the "Tooling gaps" already listed in `Docs/BACKLOG.yml`. Fix what you caused.
- A violation you find in code you didn't touch goes in `Docs/BACKLOG.yml`, one line each.
- Add a "Changes made while implementing" section to `Docs/plans/{feature}.md` for anything that differs from the
  confirmed design.

## Done when

- [ ] `Docs/plans/{feature}.md` holds the design, and the user confirmed it, state shapes included.
- [ ] The folders follow the tree, with a `.gitkeep` in each empty one.
- [ ] Types, service, slice (registered), logic, components, views and routes exist, in their folders, with their
      suffixes and the header.
- [ ] Each view has one outer `Page`, groups its components into sections, and is exported from `views/index.ts`.
- [ ] The routes have relative paths and `ErrorBoundary: RouteError`, are exported from `routes/index.ts`, and are
      spread into a layout route's `children` in `src/routes/routes.tsx`.
- [ ] Every file has a spec next to it, and `e2e/` has one test for the main flow.
- [ ] Lint, tsc and tests report nothing new.
