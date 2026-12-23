# Store slice guide

Redux Toolkit. The store is configured in `src/store/store.ts`. Use the typed hooks:
`useAppSelector` (`@/hooks/useAppSelector`) to read and `useAppDispatch` (`@/hooks/useAppDispatch`) to dispatch.

## Where a slice goes

| Kind     | Location                    | Examples                             |
| -------- | --------------------------- | ------------------------------------ |
| App-wide | `src/store/{slice}/`        | `app` (app data), `user` (user data) |
| Domain   | `features/{feature}/store/` | items, orders, cart, settings        |

Use a separate slice for each domain, and register every slice's reducer in the `rootReducer` in
`src/store/store.ts`. The app uses the `store` exported there. Tests call `setupStore(preloadedState)` to get a fresh
store each.

## Rules

- **The user defines the state shape.** Don't invent state fields. Ask.
- Each state property's interface is named `I{PropertyName}State` (`IAppBarState`, `ISideDrawerState`).
- File name: `{store-name}.slice.ts`.
- Action names are camelCase, verb first: `setAppBarTitle`, `openModal`, `addModal`, `fetchUser`. See
  [Store action names](../general-guidelines/README.md#store-action-names).
- Each slice default-exports its reducer. Actions are named exports.
- For every action, write down which state it changes and the logic it runs (see the modal manager below).
- Add a spec next to the slice (`{store-name}.slice.spec.ts`) that runs the reducer on each action. See the
  [Testing guide](../testing/README.md#store-slices).
- When an app-wide slice's state or actions change, update its tables under [App-wide slices](#app-wide-slices).

## Slice pattern

A trimmed excerpt of `src/store/app/app-data.slice.ts`, with one action that takes a payload and one that doesn't:

```ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface IAppBarState {
  title?: string | undefined;
}

export interface ISideDrawerState {
  isOpen: boolean;
}

export interface IAppDataState {
  appBar: IAppBarState;
  sideDrawer: ISideDrawerState;
}

/**
 * Initial app data state
 *
 * @type {IAppDataState}
 */
const initialAppDataState: IAppDataState = {
  appBar: { title: 'Home State' },
  sideDrawer: { isOpen: false },
};

export const appDataSlice = createSlice({
  name: 'appdata',
  initialState: initialAppDataState,
  reducers: {
    setAppBarTitle(state, action: PayloadAction<string | undefined>) {
      state.appBar.title = action.payload;
    },
    setSideDrawerOpen(state) {
      state.sideDrawer.isOpen = true;
    },
  },
});

export const { setAppBarTitle, setSideDrawerOpen } = appDataSlice.actions;

export default appDataSlice.reducer;
```

Reducers "mutate" `state` directly. Redux Toolkit turns that into an immutable update.

## Async actions (thunks)

Server data that the store keeps goes through a thunk made with `createAsyncThunk`, in the slice that stores the
result:

- **Name it** like any action, verb first (`fetchOrders`, `cancelOrder`), with the type prefix
  `{sliceName}/{actionName}` (`'orders/fetchOrders'`).
- **Its payload creator** calls the feature's service and returns the data. It doesn't read or write the store itself.
- **It catches failures and returns `rejectWithValue(message)`**, the message to show the user, worked out from the
  error (an `HttpError`'s `status`, see `@/app/errors/http.error`). Declare the type with the thunk's generics:
  `createAsyncThunk<Returned, Arg, { rejectValue: string }>`.
- **It generates three lifecycle actions:** `pending`, `fulfilled` (the data is `action.payload`) and `rejected`
  (the `rejectWithValue` message is `action.payload`; an error the thunk didn't catch is `action.error`). Handle them
  in `extraReducers` with `builder.addCase`. `reducers` holds only the slice's own actions.
- **Record each request's progress** next to its data: a `status` (`'idle' | 'loading' | 'succeeded' | 'failed'`)
  and an `error` message. They're part of the state shape, so the user approves them like any other field.

```ts
export const fetchOrders = createAsyncThunk<IOrder[], void, { rejectValue: string }>(
  'orders/fetchOrders',
  async (_arg, { rejectWithValue }) => {
    try {
      return await orderService.fetchOrders();
    } catch (error) {
      return rejectWithValue(getOrdersErrorMessage(error));
    }
  },
);

// in createSlice({ … }):
extraReducers: (builder) => {
  builder
    .addCase(fetchOrders.pending, (state) => {
      state.orderList.status = 'loading';
      state.orderList.error = undefined;
    })
    .addCase(fetchOrders.fulfilled, (state, action) => {
      state.orderList.status = 'succeeded';
      state.orderList.items = action.payload;
    })
    .addCase(fetchOrders.rejected, (state, action) => {
      state.orderList.status = 'failed';
      state.orderList.error = action.payload ?? action.error.message;
    });
},
```

- **A component that must act on the outcome** (navigate, show a toast, close a form) calls `unwrap()` on the
  dispatch. It returns the `fulfilled` payload, or throws the `rejectWithValue` message:

  ```ts
  try {
    await dispatch(cancelOrder(orderId)).unwrap();
    toast.success('Order cancelled');
  } catch (error) {
    toast.error(typeof error === 'string' ? error : 'Unexpected error occurred.');
  }
  ```

  A component that only shows the data reads `status` and `error` from the store instead.

- To skip a request, for example when the data is already loaded, pass a `condition(arg, { getState })` option.
  When it returns `false`, the thunk dispatches nothing.
- To test a reducer on its own, build lifecycle actions with the thunk's action creators:
  `fetchOrders.fulfilled(payload, requestId)`, `fetchOrders.pending(requestId)`,
  `fetchOrders.rejected(null, requestId, arg, message)`.

The [Feature guide](../feature/README.md#server-data-services-and-thunks) shows the whole slice, the component that
dispatches it, and when a one-off request may skip the store.

## App-wide slices

### `store/app`: app data (exists)

File: `src/store/app/app-data.slice.ts`. Slice name `appdata`, registered as `appData` in the root reducer, so
components read it as `state.appData.…`.

**State**

| Field              | Type               | Initial value                                                                                                |
| ------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `appBar`           | `IAppBarState`     | `{ position: 'TOP', title: 'Home State', showBackButton: true, breadcrumb: [{ label: 'Home', path: '/' }] }` |
| `sideDrawer`       | `ISideDrawerState` | `{ isOpen: false }`                                                                                          |
| `isOverlayPresent` | `boolean`          | `false`                                                                                                      |

`IAppBarState` is `{ position: 'TOP' | 'BOTTOM'; title?; showBackButton; breadcrumb: IBreadcrumb[]; data? }`.

**Actions** (all named exports of `app-data.slice.ts`)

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

### `store/user`: user data (exists)

File: `src/store/user/user.slice.ts`. Slice name `user`, registered as `user` in the root reducer, so components
read it as `state.user.…`. It holds the logged-in user and the tokens, in memory only: nothing writes them to
localStorage, so a page reload logs the user out.

**State**

| Field          | Type                                 | Initial value        |
| -------------- | ------------------------------------ | -------------------- |
| `currentUser`  | `IAuthUser \| null` (`{ id, name }`) | `null`               |
| `accessToken`  | `string`                             | `''`                 |
| `refreshToken` | `string`                             | `''`                 |
| `login`        | `ILoginState` (`{ status, error? }`) | `{ status: 'idle' }` |

`ILoginState.status` is a `RequestStatus`: `'idle' | 'loading' | 'succeeded' | 'failed'`.

**Actions** (all named exports of `user.slice.ts`)

| Action            | Payload                       | What it changes                                                                                                                                                                                                                                                          |
| ----------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `loginUser`       | `{ email, password }` (thunk) | Calls `userService.login`. `pending`: `login` is `loading`. `fulfilled`: `currentUser` is `{ id, name: '' }` (the reply has no name) and `accessToken` is the token. `rejected`: `login` is `failed` with the message from `rejectWithValue`. `LoginForm` dispatches it. |
| `setCurrentUser`  | `IAuthUser`                   | Sets `currentUser`.                                                                                                                                                                                                                                                      |
| `setAccessToken`  | `string`                      | Sets `accessToken`.                                                                                                                                                                                                                                                      |
| `setRefreshToken` | `string`                      | Sets `refreshToken`.                                                                                                                                                                                                                                                     |
| `logOutUser`      | —                             | Back to the initial state. `LogoutView` and the 401 handler in `main.tsx` dispatch it.                                                                                                                                                                                   |

`loginUser` rejects with "Invalid credentials" on a 401, "Something went wrong. Please try again." on any other
`HttpError`, and "Unexpected error occurred." otherwise.

`AppBar`, `Navbar` and `SideMenu` read `currentUser`; `httpClient` sends `accessToken` (see `src/main.tsx`).
Refreshing the access token is planned (`Docs/TODO.yml`), not built.

### Modal manager (planned)

Every modal currently active in the app has its state in the store.

- `IModalState`: `id: string | number`, `open: boolean`, z-index (positive integer).
- `modalManagerSlice` state: `modalStates: IModalState[]`, `lastZIndex: number` (last z-index used).
- Reducers:
  - `addModal`: create a unique id, build `IModalState` with z-index `lastZIndex + 1`, push it to `modalStates`,
    update `lastZIndex` (once per action), return the modal state.
  - `openModal(modalId)` / `closeModal(modalId)`: check that the id exists, then set `open`.
  - `removeModal(modalId)`: check that the id exists, then remove it from `modalStates`.
- When a modal closes it is removed from the array. The modal with the highest z-index closes first, so update
  `lastZIndex` at the same time.
- Components open and close modals only through these actions and `modalStates`.
