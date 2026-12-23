---
name: store-slice
description: Add or change Redux Toolkit state in this app - an app-wide slice in src/store or a feature slice in src/features/{feature}/store, its actions, createAsyncThunk thunks for server data, its registration in src/store/store.ts, and its spec. The user defines every state shape; this skill never invents one.
when_to_use: The user asks to store or share data between components, add or change an action, load server data into the store, track a request's loading or error status, or change app-wide state (app bar, side drawer, overlay, current user, modals).
argument-hint: '[the state or action needed]'
---

# Store slice

Add or change one slice: its state, actions, thunks and spec. The request: $ARGUMENTS

Work through the steps in order. Write no code until step 3 is settled.

## 1. Look first

- Read `src/store/store.ts`: every slice's reducer is registered in its `rootReducer`. Then read the slice files
  (`src/store/*/` and `src/features/*/store/`). Grep for the action or field you'd add: it may exist under another
  name.
- **The app-wide slice that exists**, `src/store/app/app-data.slice.ts`: slice name `appdata`, registered as
  `appData`, so components read `state.appData.…`.

  | Field              | Type               | Initial value                                                                                                |
  | ------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------ |
  | `appBar`           | `IAppBarState`     | `{ position: 'TOP', title: 'Home State', showBackButton: true, breadcrumb: [{ label: 'Home', path: '/' }] }` |
  | `sideDrawer`       | `ISideDrawerState` | `{ isOpen: false }`                                                                                          |
  | `isOverlayPresent` | `boolean`          | `false`                                                                                                      |

  | Action                    | Payload                   | What it changes                                                          |
  | ------------------------- | ------------------------- | ------------------------------------------------------------------------ |
  | `setAppBarData`           | `Partial<IAppBarState>`   | Merges the payload into `appBar`. Fields it leaves out keep their value. |
  | `setAppBarBreadcrumb`     | `IBreadcrumb[]`           | Replaces `appBar.breadcrumb`.                                            |
  | `setAppBarTitle`          | `string \| undefined`     | Sets `appBar.title`. `Page` dispatches it with its `appBarTitle`.        |
  | `setAppBarPosition`       | `'TOP' \| 'BOTTOM'`       | Sets `appBar.position`.                                                  |
  | `setAppBarShowBackButton` | `boolean`                 | Sets `appBar.showBackButton`.                                            |
  | `setAppBarExtraData`      | `Record<string, unknown>` | Replaces `appBar.data`.                                                  |
  | `setSideDrawerOpen`       | —                         | Sets `sideDrawer.isOpen` to `true`.                                      |
  | `setSideDrawerClose`      | —                         | Sets `sideDrawer.isOpen` to `false`.                                     |
  | `setOverlayStatusTrue`    | —                         | Sets `isOverlayPresent` to `true`.                                       |
  | `setOverlayStatusFalse`   | —                         | Sets `isOverlayPresent` to `false`.                                      |

- **The app-wide user slice**, `src/store/user/user.slice.ts`: slice name `user`, registered as `user`, so
  components read `state.user.…`. It holds the logged-in user and the tokens, in memory only (never localStorage).

  | Field          | Type                                 | Initial value        |
  | -------------- | ------------------------------------ | -------------------- |
  | `currentUser`  | `IAuthUser \| null` (`{ id, name }`) | `null`               |
  | `accessToken`  | `string`                             | `''`                 |
  | `refreshToken` | `string`                             | `''`                 |
  | `login`        | `ILoginState` (`{ status, error? }`) | `{ status: 'idle' }` |

  | Action            | Payload                       | What it changes                                                                                                                                                                                      |
  | ----------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `loginUser`       | `{ email, password }` (thunk) | Calls `userService.login`. `fulfilled`: `currentUser` is `{ id, name: '' }`, `accessToken` the token. `rejected`: `login` is `failed` with the `rejectWithValue` message. `LoginForm` dispatches it. |
  | `setCurrentUser`  | `IAuthUser`                   | Sets `currentUser`.                                                                                                                                                                                  |
  | `setAccessToken`  | `string`                      | Sets `accessToken`.                                                                                                                                                                                  |
  | `setRefreshToken` | `string`                      | Sets `refreshToken`.                                                                                                                                                                                 |
  | `logOutUser`      | —                             | Back to the initial state. `LogoutView` and the 401 handler in `src/main.tsx` dispatch it.                                                                                                           |

  Refreshing the access token is planned (`Docs/TODO.yml`), not built.

- **Planned, not built.** Needs the user's confirmation before any code:
  - **The modal manager**: every active modal's state in the store. `IModalState` is `id: string | number`,
    `open: boolean` and a z-index (a positive integer). The slice state is `modalStates: IModalState[]` and
    `lastZIndex: number`. Its reducers: `addModal` (unique id, z-index `lastZIndex + 1`, push, update `lastZIndex`
    once), `openModal` and `closeModal` (check the id exists, set `open`), `removeModal` (check the id exists, remove
    it). A closed modal is removed, and `lastZIndex` updated with it. Components open and close modals only through
    these actions. The state shape and actions aren't confirmed yet.

## 2. Decide

**Does it belong in the store at all?** Put each piece of state in the narrowest place every reader can reach:

| State                                                                     | Where                                                               |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Data many features read: app bar, side drawer, overlay, user, modals      | App-wide slice, `src/store/{slice}/{store-name}.slice.ts`           |
| One domain's data (orders, cart, settings)                                | Feature slice, `src/features/{feature}/store/{store-name}.slice.ts` |
| State shared by components in one subtree of a feature (a form, a wizard) | A feature context (use the `hook` skill)                            |
| State only one component uses                                             | `useState` in that component                                        |

- **Don't store derived data.** Store what the server or the user gave you, and compute the rest while rendering
  (a filtered list, counts, totals).
- **A one-off request** whose result only one component needs, and that nothing stores, skips the store: the
  component calls the service and keeps the answer in `useState`. As soon as a second component needs it, or it must
  survive the component unmounting, it goes through a thunk and a slice.
- One slice per domain. A feature that touches a major domain area usually needs its own slice.

## 3. Ask the user

**The user defines every state shape. Never invent a field.** Ask with `AskUserQuestion`; you may offer a draft
built from the user's own words as an option, but write nothing until the user has confirmed every field. Skip
what the request already answers, and say what you took from it.

**Inputs**

1. **The slice:** an existing one, a new app-wide slice, or a new feature slice, and its name.
2. **The state shape:** every field's name, type and initial value. Each request's progress is part of the shape
   too: a `status` (`'idle' | 'loading' | 'succeeded' | 'failed'`) and an `error` message, so the user approves them
   like any other field.
3. **The actions,** as a table the user confirms:

   | Action | Payload | What it changes | Logic |
   | ------ | ------- | --------------- | ----- |

4. **The thunks:** which server calls, the service method each one calls, and what each lifecycle action changes.
   The API layer (`api/base/`, `api/errors/`) isn't decided yet: ask how the service reaches the server.

**Permissions: always ask first**

- Any new field, action or slice (that's what step 3 is for).
- Changing or removing a field or action that existing code uses. Grep for it and list the callers.
- Anything about the modal manager.
- A new dependency, a config change, or turning off a lint or type rule.

## 4. Write it

Templates are in [examples.md](examples.md).

- **File:** `{store-name}.slice.ts`, kebab-case. It starts with the copyright header, exactly:

  ```ts
  /**
   * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
   */
  ```

- **State types:** each state property gets an `interface` named `I{PropertyName}State` (`IAppBarState`,
  `IOrderListState`), and so does the slice's whole state (`IOrdersState`). Exported, so specs and selectors can use
  them. Never `any`. `exactOptionalPropertyTypes` is on: write optional fields as `error?: string | undefined`.
- **Initial state:** a typed `const` (`const initialOrdersState: IOrdersState = { … }`).
- **`createSlice`:** `name` is the slice name, which prefixes every action type (`{sliceName}/{actionName}`).
- **Action names** are the `reducers` keys: camelCase, verb first, imperative.

  | Intent                | Pattern                                          | Example                                               |
  | --------------------- | ------------------------------------------------ | ----------------------------------------------------- |
  | Replace a value       | `set{Property}`                                  | `setAppBarTitle`                                      |
  | Add / remove an item  | `add{Thing}` / `remove{Thing}`                   | `addModal`, `removeModal`                             |
  | Toggle a UI state     | `open{Thing}` / `close{Thing}` / `toggle{Thing}` | `openModal`, `closeModal`                             |
  | Back to initial state | `reset{Thing}`                                   | `resetAppBar`                                         |
  | Async (thunk)         | `fetch{Thing}`, `save{Thing}`, …                 | `fetchUser` (`createAsyncThunk('user/fetchUser', …)`) |

  Prefer one meaningful action over several setters dispatched together.

- **Reducers** "mutate" `state` directly; Redux Toolkit turns that into an immutable update. Type a payload with
  `PayloadAction<T>`.
- **Reducers are pure.** No HTTP, timers or random ids in a reducer. Side effects go in thunks.
- **Exports:** the slice's reducer is the **default export**. Actions, thunks and state types are named exports.
- **Never write action type strings by hand**, except the `'{sliceName}/{actionName}'` prefix of `createAsyncThunk`.
- **Imports** from `src` use `@/…`; type-only imports use `import type`.

### Thunks (server data)

Server data the store keeps goes through a thunk made with `createAsyncThunk`, in the slice that stores the result.

- **Name it** like any action, verb first (`fetchOrders`, `cancelOrder`), with the type prefix
  `'{sliceName}/{actionName}'` (`'orders/fetchOrders'`). Type it with the generics
  `createAsyncThunk<Returned, Arg, { rejectValue: string }>`.
- **Its payload creator** calls the feature's service (which calls `httpClient` from `@/app/http/http-client`) and
  returns the data. It doesn't read or write the store itself.
- **It catches failures and returns `rejectWithValue(message)`**: the message to show the user, worked out from the
  error (an `HttpError`'s `status`, `@/app/errors/http.error`).
- **It dispatches three lifecycle actions:** `pending`, `fulfilled` (the data is `action.payload`) and `rejected`
  (the `rejectWithValue` message is `action.payload`; an uncaught error is `action.error`). Handle them in
  `extraReducers` with `builder.addCase`; `rejected` stores `action.payload ?? action.error.message`. `reducers`
  holds only the slice's own actions.
- **Record each request's progress** next to its data, in the `status` and `error` the user approved.
- **A component that must act on the outcome** (navigate, toast, close a form) calls `unwrap()`:
  `await dispatch(cancelOrder(id)).unwrap()` returns the payload or throws the `rejectWithValue` message, so the
  component catches it. A component that only shows the data reads `status` and `error` from the store instead.
- To skip a request, for example when the data is already loaded, pass a `condition(arg, { getState })` option.
  When it returns `false`, the thunk dispatches nothing.
- Components dispatch the thunk from a `useEffect` (every value it uses in the dependency array) or a
  `handle{Event}`, never while rendering.

### Register it

A new slice's reducer goes in the `rootReducer` in `src/store/store.ts`, under the key components will read
(`orders: ordersReducer` → `state.orders.…`). `RootState`, the typed hooks and `setupStore` pick it up from there.

## 5. Write the spec

The spec sits next to the slice: `{store-name}.slice.spec.ts`. It starts with the copyright header and imports the
test API from `vitest` explicitly.

- **Run the reducer on each action** as a plain function: state in, action in, state out. Get the initial state
  with `reducer(undefined, { type: 'unknown' })`.
- **Thunk lifecycle actions** are built with the thunk's action creators: `fetchOrders.pending('request-1')`,
  `fetchOrders.fulfilled(payload, 'request-1')`, `fetchOrders.rejected(null, 'request-1', arg, 'message')`.
- **The whole thunk:** dispatch it to a real store from `setupStore()` (`@/store/store`), with an MSW handler
  answering the request (`server.use(http.get(…))`, `server` from `@/test/msw/server`). Never mock axios. A request
  no handler covers fails the test. An endpoint mocked from a Postman collection (the `mock-server` skill) already
  has a default handler: assert against its fixture, or override it with a scenario
  (`server.use(orderScenarios.fetchOrdersServerError)`) or an inline handler.
- **State for component specs** is built from the slice itself (`appDataReducer(undefined, setSideDrawerOpen())`),
  not written out by hand, so specs keep working when the state grows.

## 6. Check

Run all three:

```bash
npm run lint
npx tsc -p tsconfig.json
npm test
```

- Nothing new may appear beyond the "Tooling gaps" already listed in `Docs/BACKLOG.yml`. Fix what you caused.
- A violation you find in code you didn't touch goes in `Docs/BACKLOG.yml`, one line each.
- A change to an app-wide slice: the docs keep a table of its state and actions. Grep `Docs` for
  `setOverlayStatusFalse` to find it and update it.

## Done when

- [ ] The state belongs in a slice (not derived, not one component's, not a one-off request).
- [ ] The user confirmed every field (with `status` and `error`), every action and every thunk.
- [ ] `{store-name}.slice.ts` is in the right folder, with the header, `I{PropertyName}State` interfaces, pure
      reducers, a default-exported reducer and named action exports.
- [ ] Thunks return `rejectWithValue(message)` on failure, and handle `pending`, `fulfilled` and `rejected` in
      `extraReducers`.
- [ ] A new slice is registered in `rootReducer`.
- [ ] The spec runs the reducer on every action and lifecycle action, and runs each thunk against MSW.
- [ ] Lint, tsc and tests report nothing new.
