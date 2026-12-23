# Feature templates

Copy the templates you need, then rename them. Each one follows every rule in [SKILL.md](SKILL.md). They follow an
`orders` feature: an illustration, not a planned feature, whose state shapes are made up to show the pattern. Real
state shapes come from the user.

The `orders` slice and its spec are in the `store-slice` skill's templates. `OrderTable` and `OrderTableRow` are in
the `component` skill's templates, and a provider like `OrderFilterProvider` follows the `hook` skill's templates.

## Types

`src/features/orders/types/order.model.ts`:

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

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

## Utils

`src/features/orders/utils/order-filter.utils.ts`: a pure function, data in and data out. The slice stores the orders,
not the filtered list.

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { IOrder, OrderStatusFilter } from '@/features/orders/types/order.model';

/** The orders that match the status filter and whose customer name contains the search text. */
export const filterOrders = (orders: IOrder[], status: OrderStatusFilter, searchText: string): IOrder[] => {
  const query = searchText.trim().toLowerCase();
  return orders.filter(
    (order) => (status === 'all' || order.status === status) && order.customerName.toLowerCase().includes(query),
  );
};
```

Spec, `order-filter.utils.spec.ts`: plain data, no rendering.

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { filterOrders } from '@/features/orders/utils/order-filter.utils';
import type { IOrder } from '@/features/orders/types/order.model';

const orders: IOrder[] = [
  { id: '1', customerName: 'Ada', total: 42, status: 'pending' },
  { id: '2', customerName: 'Grace', total: 7, status: 'completed' },
];

describe('filterOrders', () => {
  it('keeps the orders with the chosen status', () => {
    expect(filterOrders(orders, 'completed', '')).toEqual([orders[1]]);
  });

  it('matches the customer name without regard to case', () => {
    expect(filterOrders(orders, 'all', ' ada ')).toEqual([orders[0]]);
  });
});
```

## Service

`src/features/orders/api/order.service.ts`. **The API layer isn't decided:** ask the user how services reach the
server before writing one. Whatever it becomes, each method returns the response data:

```ts
orderService.fetchOrders(): Promise<IOrder[]>
orderService.cancelOrder(orderId: string): Promise<IOrder>
```

## View

`src/features/orders/views/order-list.view.tsx`: sections of components, one outer `Page`, and a provider around
only the sections that share its state.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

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

The view tree, written into the design's Sections table:

```text
OrderListView                          views/order-list.view.tsx
└─ Page "Orders"                       rendered by DefaultLayout's <Outlet />
   ├─ <section> Order summary
   │  └─ OrderStatusSummary            feature: reads state.orders
   │     └─ StatusLabel                app-wide reusable: props
   └─ OrderFilterProvider              filter state for the two sections below
      ├─ <div> filters
      │  └─ OrderFilters               feature: reads and sets the filter context
      │     └─ SearchBar               shared: props
      └─ <section> Orders
         └─ OrderTable                 feature: reads state.orders and the filter context, dispatches
            └─ OrderTableRow           child of OrderTable: props, onCancel
               └─ StatusLabel          app-wide reusable: props
```

`src/features/orders/views/index.ts`:

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

export { OrderListView } from '@/features/orders/views/order-list.view';
```

## Route

`src/features/orders/routes/orders.route.tsx`:

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { RouteObject } from 'react-router-dom';
import { OrderListView } from '@/features/orders/views';
import { RouteError } from '@/components/route-error/route-error.component';

/** Children of the `/` route, so they render inside `DefaultLayout`. Paths are relative to `/`. */
export const ordersRoutes: RouteObject[] = [{ path: 'orders', Component: OrderListView, ErrorBoundary: RouteError }];
```

`src/features/orders/routes/index.ts`:

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

export { ordersRoutes } from '@/features/orders/routes/orders.route';
```

Then spread them into the `children` of their layout route in `src/routes/routes.tsx`:

```ts
import { ordersRoutes } from '@/features/orders/routes';

export const routes: RouteObject[] = [
  createRootRoute([
    { path: '/', Component: DefaultLayout, children: [...homeRoutes, ...ordersRoutes] },
    { path: '/auth', Component: AuthLayout, children: authRoutes },
  ]),
];
```

## E2E test

`e2e/orders.spec.ts`: the main flow, against the running app. It never imports from `src/`.

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { expect, test } from '@playwright/test';

test('a pending order can be cancelled', async ({ page }) => {
  await page.goto('/orders');

  const row = page.getByRole('row', { name: /Ada/ });
  await row.getByRole('button', { name: 'Cancel' }).click();

  await expect(row).toContainText('Cancelled');
});
```
