# Feature guide

A feature is a self-contained part of the app (`auth`, `home`) under `src/features/{feature}/`. This guide takes a
feature from idea to code: design it with the user first, then build its types, logic, state, components and views,
and decide when its state changes.

> The examples follow an `orders` feature. It's an illustration, not a planned feature, and its state shapes are made
> up to show the pattern: the user defines real state shapes. Snippets leave out the copyright header that every file
> starts with.

## Build order

```text
1. Design       Docs/plans/{feature}.md, confirmed with the user
2. Types        types/{name}.model.ts
3. Service      api/{service-name}.service.ts
4. Slice        store/{store-name}.slice.ts, with its thunks, registered in src/store/store.ts
5. Logic        utils/{name}.utils.ts, hooks/use{HookName}.ts, context/
6. Components   components/{component-name}/, bottom-up
7. View         views/{view-name}.view.tsx: sections of components, wrapped in Page
8. Route        routes/{route-name}.route.tsx, spread into a layout route's children in src/routes/routes.tsx
9. Tests        a spec next to each file, one E2E test for the main flow
```

## Folder structure

```text
src/features/{feature}/
├─ api/
│  ├─ errors/       {name}.error.ts: the feature's error classes, extending InfiniteReactAppError
│  ├─ base/         TBD: request logic of the feature's own (httpClient already covers the app-wide part)
│  ├─ {service-name}.service.ts  API classes (folder stays empty if there are none)
│  ├─ {service-name}.handlers.ts the service's mock API handlers, from a Postman collection (Mock server guide)
│  └─ {service-name}.fixtures.ts the mock API's data: the collection's saved examples
├─ hooks/           feature-only hooks, one per use{HookName}.ts file
├─ context/         feature-only contexts and providers
├─ store/           domain Redux slices and their thunks
├─ types/           {name}.model.ts: interfaces, classes and helper types
├─ utils/           {name}.utils.ts: pure helper functions
├─ components/      components used only by this feature, one {component-name}/ folder each
├─ views/           {view-name}.view.tsx page components (+ index.ts re-exporting them)
└─ routes/          {route-name}.route.tsx files (+ index.ts re-exporting them)
```

Keep empty folders with a `.gitkeep`.

## Anatomy of a feature

```text
Route                          /orders
└─ View                        OrderListView, wrapped in Page
   ├─ section                  one part of the page: a <section> or <div>, not a component
   │  └─ feature components    read and change state
   │     └─ src/components     app-wide reusable and shared: feature data in through props, on{Event} out
   └─ section …
```

| Layer                         | Lives in                                                     | Does                                                                                                                                                                               | Never                                                                             |
| ----------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| View                          | `views/{view-name}.view.tsx`                                 | Composes the page from sections. Sets the app bar title through `Page`, reads route params (`useParams`), mounts feature providers, and may read the store when the page needs it. | Changes state. Feature components do that.                                        |
| Section                       | Not a file: a `<section>` or `<div>` in the view             | Groups the components that serve one part of the page (a summary, the filters, a table).                                                                                           | Holds state or logic of its own.                                                  |
| Feature component (and child) | `components/{component-name}/{component-name}.component.tsx` | Renders one part of a section. May read state (`useAppSelector`, a feature context's hook) and change it (dispatch actions and thunks, call context setters). Owns its `useState`. | Fetches data the store keeps by calling a service. It dispatches a thunk instead. |
| App-wide reusable and shared  | `src/components/{component-name}/`                           | Reusable building blocks, and app-wide behaviour. See the [Component guide](../component/README.md#pick-the-kind).                                                                 | Reads or changes feature state. Feature data reaches them through props.          |
| `_app`                        | `src/components/_app/`, always                               | Wraps app-level state: user, tokens, side drawer, modals, overlays. See the [App components guide](../app-components/README.md).                                                   | Lives in a feature.                                                               |

- A feature component _may_ read state; it doesn't have to. A part that only displays what its parent already has
  (`OrderTableRow` below) takes props, and is easier to reuse and test.
- A part that only makes sense inside one parent is a [child component](../component/README.md#child-components)
  in the parent's folder (`order-table/order-table-row.component.tsx`).
- Components import one way: view → feature → shared → `_app` → reusable. See
  [Import direction](../component/README.md#import-direction).

## Design the feature first

Before writing code, write the design to `Docs/plans/{feature}.md` and go through it with the user. Use this
template:

```markdown
# Feature: {name}

## Core concept

- **Description:** one paragraph on what the feature does.
- **Users and problem:** who uses it, and what it solves for them.
- **Domain entities:** each entity and its fields (they become `types/{name}.model.ts`).
- **User flows:** numbered steps for each main task.

## Pages

| View | Route | `Page` title |

## Sections

One table per page. Mark each component as new (feature) or existing (from `src/components`).

| Section | Purpose | Components |

## State

| State | Where it lives | Read by | Changed by |

## Slices

For each slice: confirmed by the user (yes/no), its state shape (from the user), and its actions and thunks:

| Action | Payload | What it changes | Logic |

## Logic

| Logic | Where |

## When state changes

| Trigger | Component | Action or setter | State that changes |

## Hooks, contexts and providers

## Routes

## Tests
```

To fill in **State**, use [Where state lives](../architecture/README.md#where-state-lives). For **Sections**, check
the [Existing components](../component/README.md#existing-components) and the
[App components guide](../app-components/README.md) for components you can reuse.

### Confirm with the user before writing code

1. **Name and description** of the feature.
2. **Pages:** each view and its route.
3. **Sections and components** of each page, and which existing components are reused.
4. **Slices:** whether the feature needs its own slice (it usually does when it touches a major domain area), the
   slice's state shape and the actions it needs. The user defines state shapes. Never invent them. See the
   [Store slice guide](../store-slice/README.md).
5. **Hooks, contexts and providers.**
6. **Visual decisions** the app's [styling decisions](../../styling/README.md) don't answer yet.

## Types and logic

Domain types go in `types/{name}.model.ts`:

```ts
export type OrderStatus = 'pending' | 'completed' | 'cancelled';

/** The status filter offers every status, plus 'all'. */
export type OrderStatusFilter = OrderStatus | 'all';

export interface IOrder {
  id: string;
  customerName: string;
  total: number;
  status: OrderStatus;
}
```

### Where logic lives

| Logic                                            | Where                                     | Orders example                           |
| ------------------------------------------------ | ----------------------------------------- | ---------------------------------------- |
| Calculations, filtering, formatting, validation  | Pure functions in `utils/{name}.utils.ts` | `filterOrders`, `countOrdersByStatus`    |
| HTTP requests                                    | `api/{service-name}.service.ts`           | `orderService.fetchOrders()`             |
| Async workflows: send a request, store the reply | Thunks in the slice                       | `fetchOrders`, `cancelOrder`             |
| How state changes in response to an action       | Reducers in the slice                     | `fetchOrders.fulfilled` stores the items |
| Stateful logic several components reuse          | `hooks/use{HookName}.ts`                  | —                                        |
| State shared by one subtree of a view            | `context/`                                | `OrderFilterProvider`                    |
| What to render                                   | Components                                | `OrderTable`                             |

- Keep `utils` functions pure: data in, data out, no React and no store. That makes them the easiest code to test.
- **Don't store derived data.** Store what the server or the user gave you, and compute the rest while rendering.
  The orders slice stores the orders, not the filtered list or the counts:

```ts
/** The orders that match the status filter and whose customer name contains the search text. */
export const filterOrders = (orders: IOrder[], status: OrderStatusFilter, searchText: string): IOrder[] => {
  const query = searchText.trim().toLowerCase();
  return orders.filter(
    (order) => (status === 'all' || order.status === status) && order.customerName.toLowerCase().includes(query),
  );
};
```

## State

Put each piece of state in the narrowest place every reader can reach (see
[Where state lives](../architecture/README.md#where-state-lives)). For the orders list page:

| State                                      | Where                                    | Why                                                           |
| ------------------------------------------ | ---------------------------------------- | ------------------------------------------------------------- |
| The orders from the server, request status | `orders` slice (`store/orders.slice.ts`) | Domain data. Two sections read it: the summary and the table. |
| The status filter and the search text      | `OrderFilterProvider` (feature context)  | Only the filters and table sections of one view share it.     |
| Whether a dropdown is open                 | `useState` in that component             | Only one component uses it.                                   |

**A feature slice** holds a domain's data. Confirm the slice with the user, and get its state shape and actions from
them, as in the [Store slice guide](../store-slice/README.md). Then register its reducer in `src/store/store.ts`, so
components can read `state.orders.…`:

```ts
const rootReducer = combineReducers({
  appData: appDataReducer,
  orders: ordersReducer,
});
```

**A feature context** holds state that several sections of one view share. Write it as a provider, a context and a
provider hook, as in [Provider hooks](../hook/README.md#provider-hooks). The orders filter context holds:

```ts
export type OrderFilterContextValue = {
  status: OrderStatusFilter;
  setStatus: (status: OrderStatusFilter) => void;
  searchText: string;
  setSearchText: (searchText: string) => void;
};
```

## Server data: services and thunks

Server data that the store keeps reaches it through a thunk. A component dispatches the thunk, the thunk calls the
feature's service, and the slice stores the result.

**Services** in `api/{service-name}.service.ts` call the API through `httpClient` (`@/app/http/http-client`).
Paths are relative to `VITE_API_URL`, the logged-in user's access token goes with every request, and every failure
rejects as an `HttpError` (`@/app/errors/http.error`) that carries the HTTP status. A service that finds an error
inside a successful reply throws an `HttpError` too (see `features/auth/api/user.service.ts`). Errors of the
feature's own go in `api/errors/{name}.error.ts` and extend `InfiniteReactAppError`. What `api/base/` adds on top is
still TBD. The examples assume a service whose methods return the response data:

```ts
orderService.fetchOrders(): Promise<IOrder[]>
orderService.cancelOrder(orderId: string): Promise<IOrder>
```

The slice declares the thunks and records each request's progress next to its data (`store/orders.slice.ts`):

```ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { HttpError } from '@/app/errors/http.error';
import { orderService } from '@/features/orders/api/order.service';
import type { IOrder } from '@/features/orders/types/order.model';

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface IOrderListState {
  items: IOrder[];
  status: RequestStatus;
  error?: string | undefined;
}

export interface IOrdersState {
  orderList: IOrderListState;
}

const initialOrdersState: IOrdersState = {
  orderList: { items: [], status: 'idle' },
};

/** The message a failed request shows the user. */
const getErrorMessage = (error: unknown): string =>
  error instanceof HttpError ? error.message : 'Unexpected error occurred.';

export const fetchOrders = createAsyncThunk<IOrder[], void, { rejectValue: string }>(
  'orders/fetchOrders',
  async (_arg, { rejectWithValue }) => {
    try {
      return await orderService.fetchOrders();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const cancelOrder = createAsyncThunk<IOrder, string, { rejectValue: string }>(
  'orders/cancelOrder',
  async (orderId, { rejectWithValue }) => {
    try {
      return await orderService.cancelOrder(orderId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const ordersSlice = createSlice({
  name: 'orders',
  initialState: initialOrdersState,
  reducers: {},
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
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const index = state.orderList.items.findIndex((order) => order.id === action.payload.id);
        if (index !== -1) {
          state.orderList.items[index] = action.payload;
        }
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.orderList.error = action.payload ?? action.error.message;
      });
  },
});

export default ordersSlice.reducer;
```

- Dispatching `fetchOrders()` dispatches `orders/fetchOrders/pending`, calls the service, then dispatches
  `…/fulfilled` with the data as the payload, or `…/rejected` with the `rejectWithValue` message as the payload.
- Each thunk catches its failures and returns `rejectWithValue(message)`, typed by `{ rejectValue: string }`. The
  `rejected` reducer stores `action.payload ?? action.error.message` (the second is for errors it didn't catch).
- `extraReducers` handles those lifecycle actions. `reducers` holds only the slice's own actions.
- `status` and `error` are part of the state shape, so the user approves them like any other field.
- More on thunks: [Async actions (thunks)](../store-slice/README.md#async-actions-thunks) in the Store slice guide.

**One-off requests.** A request whose result only one component needs, and that nothing stores, may skip the store:
the component calls the service from a `handle{Event}` or an effect and keeps the answer in its own `useState`. For
example, checking whether a username is taken while the user types. As soon as a second component needs the result,
or it should survive the component unmounting, it goes through a thunk and the slice.

## Components, sections and the view

Build bottom-up: reuse what exists, write the feature components, then compose the view.

**1. Reuse first.** Check the [Existing components](../component/README.md#existing-components) and the
[App components guide](../app-components/README.md). The orders pages reuse `StatusLabel` (app-wide reusable) and
`SearchBar` (shared).

**2. Display parts** take props and report through `on{Event}`. `OrderTableRow` is a child of `OrderTable`
(`components/order-table/order-table-row.component.tsx`):

```tsx
import type React from 'react';
import { StatusLabel } from '@/components/status-label/status-label.component';
import type { IOrder } from '@/features/orders/types/order.model';

type OrderTableRowProps = {
  order: IOrder;
  onCancel: (orderId: string) => void;
};

const OrderTableRow: React.FC<OrderTableRowProps> = ({ order, onCancel }) => {
  const handleCancelClick = (): void => {
    onCancel(order.id);
  };

  return (
    <tr>
      <td>{order.customerName}</td>
      <td>{order.total.toFixed(2)}</td>
      <td>
        <StatusLabel status={order.status} />
      </td>
      <td>
        {order.status === 'pending' && (
          <button type="button" onClick={handleCancelClick}>
            Cancel
          </button>
        )}
      </td>
    </tr>
  );
};

export { OrderTableRow };
```

**3. Components that read and change state** select from the store and the context, and dispatch
(`components/order-table/order-table.component.tsx`):

```tsx
import type React from 'react';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { cancelOrder, fetchOrders } from '@/features/orders/store/orders.slice';
import { useOrderFilter } from '@/features/orders/context/useOrderFilter';
import { filterOrders } from '@/features/orders/utils/order-filter.utils';
import { OrderTableRow } from '@/features/orders/components/order-table/order-table-row.component';

const OrderTable: React.FC = () => {
  const dispatch = useAppDispatch();
  const orders = useAppSelector((state) => state.orders.orderList.items);
  const loadStatus = useAppSelector((state) => state.orders.orderList.status);
  const { status, searchText } = useOrderFilter();

  // When the table mounts: load the orders.
  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  // When the user cancels an order in a row. unwrap() throws the rejectWithValue message when it fails.
  const handleCancel = async (orderId: string): Promise<void> => {
    try {
      await dispatch(cancelOrder(orderId)).unwrap();
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Unexpected error occurred.');
    }
  };

  if (loadStatus === 'idle' || loadStatus === 'loading') {
    return <p>Loading orders…</p>;
  }
  if (loadStatus === 'failed') {
    return <p role="alert">The orders couldn't be loaded.</p>;
  }

  // Derived from state on every render, never stored.
  const visibleOrders = filterOrders(orders, status, searchText);

  return (
    <table>
      <thead>
        <tr>
          <th>Customer</th>
          <th>Total</th>
          <th>Status</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {visibleOrders.map((order) => (
          <OrderTableRow key={order.id} order={order} onCancel={handleCancel} />
        ))}
      </tbody>
    </table>
  );
};

export { OrderTable };
```

**4. The view groups components into sections.** A section is one part of the page, grouped with a wrapper element:

- a `<section>` with an `aria-label` or a heading, for a part a user would name (assistive tech then lists it as a
  region);
- a plain `<div>`, when the grouping is only for layout.

The orders list page has three sections:

| Section | Wrapper                                | Purpose                        | Components                                                            |
| ------- | -------------------------------------- | ------------------------------ | --------------------------------------------------------------------- |
| Summary | `<section aria-label="Order summary">` | How many orders in each status | `OrderStatusSummary` (new) → `StatusLabel` (existing)                 |
| Filters | `<div>`                                | Filter by status and customer  | `OrderFilters` (new) → `SearchBar` (existing)                         |
| Table   | `<section aria-label="Orders">`        | List the orders, cancel one    | `OrderTable` (new) → `OrderTableRow` (new) → `StatusLabel` (existing) |

```text
OrderListView                          views/order-list.view.tsx
└─ Page "Orders"                       rendered by DefaultLayout's <Outlet />
   ├─ <section> Order summary
   │  └─ OrderStatusSummary            feature: reads state.orders
   │     └─ StatusLabel                app-wide reusable: props
   └─ OrderFilterProvider              filter state for the two sections below
      ├─ <div> filters
      │  └─ OrderFilters               feature: reads and sets the filter context
      │     └─ SearchBar               shared: props, searchCallback
      └─ <section> Orders
         └─ OrderTable                 feature: reads state.orders and the filter context, dispatches
            └─ OrderTableRow           child of OrderTable: props, onCancel
               └─ StatusLabel          app-wide reusable: props
```

`views/order-list.view.tsx`:

```tsx
import type React from 'react';
import { Page } from '@/components/_app/page/page.component';
import { OrderFilterProvider } from '@/features/orders/context/order-filter.provider';
import { OrderStatusSummary } from '@/features/orders/components/order-status-summary/order-status-summary.component';
import { OrderFilters } from '@/features/orders/components/order-filters/order-filters.component';
import { OrderTable } from '@/features/orders/components/order-table/order-table.component';

const OrderListView: React.FC = () => {
  return (
    <Page appBarTitle="Orders">
      {/* Summary section */}
      <section aria-label="Order summary">
        <OrderStatusSummary />
      </section>

      {/* The filters and table sections share the filter state. */}
      <OrderFilterProvider>
        {/* Filters section */}
        <div>
          <OrderFilters />
        </div>

        {/* Table section */}
        <section aria-label="Orders">
          <OrderTable />
        </section>
      </OrderFilterProvider>
    </Page>
  );
};

export { OrderListView };
```

- Wrap a provider around only the sections that share its state.
- A view reads route params with `useParams` and passes them down as props
  (`<OrderDetails orderId={orderId} />`).

## Views and the `Page` wrapper

- A route renders exactly **one** view (page) component, named `{ViewName}View` (`HomeView`, `LoginView`), in
  a file named `{view-name}.view.tsx` (`home.view.tsx`).
- A view is the top layer. It composes the feature's components into sections, and only the feature's routes import
  it (through `views/index.ts`). See [Import direction](../component/README.md#import-direction) in the Component
  guide.
- A view may read the store. Changing state happens in its feature components.
- A view renders components grouped into [sections](#components-sections-and-the-view), and may contain child
  `Page` components.
- Every main view wraps its content in `Page` (`@/components/_app/page/page.component`): one outer `Page` per view,
  with the view's `appBarTitle`.
- **Child `Page` components** are for full-page overlays, which advanced apps need, such as the Google Cloud or
  AWS consoles. A child `Page` with an `appBarTitle` sets the app bar title. One without leaves the title as it is.
  So does a main view without one: the app bar keeps the previous page's title.
- When the back button is pressed, `Page` should call a store action that hides any active modals.
  **TBD:** that action doesn't exist yet (see the modal manager in the [Store slice guide](../store-slice/README.md)).
- **A view never wraps itself in a layout.** Its route is a child of a layout route, and the layout renders it
  through `<Outlet />`. See [Routes](#routes) and
  [How a feature renders inside the layout](../architecture/README.md#how-a-feature-renders-inside-the-layout).
- Export views from `features/{feature}/views/index.ts`.

## How and when state changes

State changes at these moments only:

| When                                                   | Where                                 | How                                                                                                               | Orders example                                                           |
| ------------------------------------------------------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| A component mounts, or a value it depends on changes   | Feature component                     | `useEffect` dispatches a fetch thunk. List every value it uses in the dependency array.                           | `OrderTable` dispatches `fetchOrders()`                                  |
| The user does something                                | Feature component                     | A `handle{Event}` function dispatches an action or thunk, or calls a context setter.                              | `OrderFilters` calls `setStatus` when the status select changes          |
| A child or `src/components` component reports an event | The feature component that renders it | Passes its `handle{Event}` as the `on{Event}` prop.                                                               | `OrderTableRow`'s `onCancel` → `OrderTable`'s `handleCancel`             |
| A request settles                                      | The slice's `extraReducers`           | `pending`, `fulfilled` and `rejected` update the slice.                                                           | `cancelOrder.fulfilled` replaces the order in `orderList.items`          |
| A component needs a request's outcome                  | The component that dispatched it      | Its `handle{Event}` awaits `dispatch(thunk(arg)).unwrap()`: the payload, or the `rejectWithValue` message thrown. | `OrderTable`'s `handleCancel` shows the message when `cancelOrder` fails |
| A view renders                                         | `Page`                                | Sets the app bar title from `appBarTitle`, unless it's `''`.                                                      | `appBarTitle="Orders"`                                                   |

Cancelling an order, end to end:

```text
the user clicks Cancel
└─ OrderTableRow      onCancel(order.id)                  props only, no state
   └─ OrderTable      handleCancel(orderId)
      └─ dispatch(cancelOrder(orderId))
         ├─ orders/cancelOrder/pending                    not handled: nothing changes
         ├─ orderService.cancelOrder(orderId)             HTTP
         └─ orders/cancelOrder/fulfilled                  the reducer replaces the order in orderList.items
            └─ useAppSelector sees the new items
               ├─ OrderTable re-renders → OrderTableRow shows "Cancelled"
               └─ OrderStatusSummary re-renders with the new counts
```

Rules:

- **Never change state while rendering.** No dispatch or setter call in a component's body: do it in an effect or an
  event handler. `Page` breaks this rule today (see its [known gaps](../app-components/README.md#page)).
- **Reducers are pure.** No HTTP, timers or random ids in a reducer. Side effects go in thunks.
- **One meaningful action** beats several setters dispatched together. See
  [Store action names](../general-guidelines/README.md#store-action-names).
- **Components from `src/components` never change feature state.** They report through `on{Event}`, and a feature
  component decides what changes.
- **Store what you were given, derive the rest.** See [Where logic lives](#where-logic-lives).
- **Skip a fetch when the data is already there** with the thunk's `condition` option. See
  [Async actions (thunks)](../store-slice/README.md#async-actions-thunks).

## Routes

The router is a data router. A feature's routes are children of one layout route, so the layout renders them through
its `<Outlet />`. Define them in `routes/{route-name}.route.tsx`, with paths relative to the layout's path, the
view as `Component`, and the shared `RouteError` as `ErrorBoundary`:

```tsx
import type { RouteObject } from 'react-router-dom';
import { OrderListView, OrderDetailsView } from '@/features/orders/views';
import { RouteError } from '@/components/route-error/route-error.component';

export const ordersRoutes: RouteObject[] = [
  { path: 'orders', Component: OrderListView, ErrorBoundary: RouteError },
  { path: 'orders/:orderId', Component: OrderDetailsView, ErrorBoundary: RouteError },
];
```

Export them from `routes/index.ts`, then spread them into the `children` of their layout route in
`src/routes/routes.tsx` (`DefaultLayout` for the signed-in app, `AuthLayout` for the auth pages):

```ts
export const routes: RouteObject[] = [
  createRootRoute([
    { path: '/', Component: DefaultLayout, children: [...homeRoutes, ...ordersRoutes] },
    { path: '/auth', Component: AuthLayout, children: authRoutes },
  ]),
];
```

- `ErrorBoundary: RouteError` shows an error the view throws inside the layout, so the side menu and app bar stay.
  An error no view route catches reaches the root route's `AppErrorView`. URLs that match no route render
  `NotFoundView` (both in `features/app`).
- An `index: true` route renders at the layout's own path (`HomeView` at `/`).
- Server data goes through thunks, not route loaders or actions.

## Tests

A spec sits next to each file. See the [Testing guide](../testing/README.md).

| What                                                                                  | How                                                                                                      |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Slice reducers and thunks                                                             | Run the reducer on the thunk's lifecycle actions, and dispatch the whole thunk to a real store with MSW. |
| `utils` functions                                                                     | Call them with plain data.                                                                               |
| Components that use no store, router or context                                       | `render`.                                                                                                |
| Components and views that use the store, router or a context                          | `renderWithProviders`, inside the real feature provider, with MSW answering HTTP.                        |
| Routes, and components that need a data router (`location.state`, an `ErrorBoundary`) | `renderRoutesWithProviders(routes, { initialEntries })`.                                                 |
| The feature's main flow                                                               | One Playwright test in `e2e/`.                                                                           |

A slice spec (`store/orders.slice.spec.ts`). The thunk's action creators build its lifecycle actions: `pending` takes
a request id, `fulfilled` the payload and a request id:

```ts
import { describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw/server';
import { setupStore } from '@/store/store';
import ordersReducer, { fetchOrders, type IOrdersState } from '@/features/orders/store/orders.slice';
import type { IOrder } from '@/features/orders/types/order.model';

const order: IOrder = { id: '1', customerName: 'Ada', total: 42, status: 'pending' };

const getInitialState = (): IOrdersState => ordersReducer(undefined, { type: 'unknown' });

describe('orders slice', () => {
  // The reducer on its own: build each lifecycle action with the thunk's action creators.
  it('stores the fetched orders', () => {
    const state = ordersReducer(getInitialState(), fetchOrders.fulfilled([order], 'request-1'));

    expect(state.orderList.status).toBe('succeeded');
    expect(state.orderList.items).toEqual([order]);
  });

  // The whole thunk: a real store, with MSW answering the HTTP call.
  it('records a failed request', async () => {
    server.use(http.get('/api/orders', () => HttpResponse.json({ message: 'Server error' }, { status: 500 })));
    const store = setupStore();

    await store.dispatch(fetchOrders());

    expect(store.getState().orders.orderList.status).toBe('failed');
  });
});
```

A component spec (`components/order-table/order-table.component.spec.tsx`), inside the real provider:

```tsx
import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/test-utils';
import { OrderFilterProvider } from '@/features/orders/context/order-filter.provider';
import { OrderTable } from '@/features/orders/components/order-table/order-table.component';
import type { IOrder } from '@/features/orders/types/order.model';

const order: IOrder = { id: '1', customerName: 'Ada', total: 42, status: 'pending' };

describe('OrderTable', () => {
  it('cancels an order', async () => {
    server.use(
      http.get('/api/orders', () => HttpResponse.json([order])),
      http.post('/api/orders/1/cancel', () => HttpResponse.json({ ...order, status: 'cancelled' })),
    );
    const { user } = renderWithProviders(
      <OrderFilterProvider>
        <OrderTable />
      </OrderFilterProvider>,
    );

    const row = await screen.findByRole('row', { name: /Ada/ });
    await user.click(within(row).getByRole('button', { name: 'Cancel' }));

    expect(await within(row).findByText('Cancelled')).toBeInTheDocument();
  });
});
```

## Checklist

1. **Design** written to `Docs/plans/{feature}.md` and confirmed with the user (see
   [Confirm with the user before writing code](#confirm-with-the-user-before-writing-code)).
2. **Folders** created as in [Folder structure](#folder-structure), with a `.gitkeep` in each empty one.
3. **Types** in `types/{name}.model.ts`.
4. **Service** in `api/{service-name}.service.ts`, calling `httpClient`.
5. **Slice** with the user's state shape, its actions and its thunks, registered in `src/store/store.ts` (see the
   [Store slice guide](../store-slice/README.md)).
6. **Logic:** `utils/{name}.utils.ts`, hooks and contexts.
7. **Components**, bottom-up, one folder each: display parts first, then the components that read and change state
   (see [Feature components](../component/README.md#feature-components)).
8. **Views** composed of sections and wrapped in `Page`, exported from `views/index.ts` (see
   [Views and the `Page` wrapper](#views-and-the-page-wrapper)).
9. **Routes** with relative paths and `ErrorBoundary: RouteError`, exported from `routes/index.ts` and spread into
   a layout route's `children` in `src/routes/routes.tsx`.
10. **Tests:** a spec next to each slice, utils file, hook, component and view, and an E2E test in `e2e/` for the
    main flow.
11. **Check:** `npm test`, `npx tsc -p tsconfig.json` and `npm run lint` report nothing new.
