# Component templates

Copy the template for the kind you picked, then rename it. Each one follows every rule in [SKILL.md](SKILL.md). The
components here are illustrations: none of them is in the codebase.

## App-wide reusable (display only)

`src/components/empty-state/empty-state.component.tsx`: props in, JSX out, a `children` slot for content the parent
decides.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  title: string;
  message?: string | undefined;
  children?: ReactNode;
};

const EmptyState: React.FC<EmptyStateProps> = ({ title, message, children }) => {
  return (
    <section>
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {children}
    </section>
  );
};

export { EmptyState };
```

The parent fills the slot:

```tsx
<EmptyState title="No orders yet" message="Orders you place show up here.">
  <Button label="Browse products" />
</EmptyState>
```

Spec, `src/components/empty-state/empty-state.component.spec.tsx`:

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from '@/components/empty-state/empty-state.component';

describe('EmptyState', () => {
  it('shows the title, the message and the slot content', () => {
    render(
      <EmptyState title="No orders yet" message="Orders you place show up here.">
        <button type="button">Browse products</button>
      </EmptyState>,
    );

    expect(screen.getByRole('heading', { name: 'No orders yet' })).toBeInTheDocument();
    expect(screen.getByText('Orders you place show up here.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Browse products' })).toBeInTheDocument();
  });

  it('leaves the message out when there is none', () => {
    render(<EmptyState title="No orders yet" />);

    expect(screen.queryByRole('paragraph')).not.toBeInTheDocument();
  });
});
```

A handler prop is checked with `vi.fn()`. This spec tests the real `ConfirmDeleteModal`:

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { ConfirmDeleteModal } from '@/components/confirm-delete-modal/confirm-delete-modal.component';

describe('ConfirmDeleteModal', () => {
  it('calls onConfirm when Yes is clicked', async () => {
    const user = userEvent.setup();
    const handleConfirm = vi.fn();
    render(<ConfirmDeleteModal itemName="Order 42" onConfirm={handleConfirm} onCancel={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Yes' }));

    expect(handleConfirm).toHaveBeenCalledTimes(1);
  });
});
```

## Shared (with logic, app-wide state)

`src/components/side-drawer-toggle/side-drawer-toggle.component.tsx`: reads one value from the store and dispatches
an app-wide action from an event handler.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { setSideDrawerClose, setSideDrawerOpen } from '@/store/app/app-data.slice';

const SideDrawerToggle: React.FC = () => {
  const isOpen = useAppSelector((state) => state.appData.sideDrawer.isOpen);
  const dispatch = useAppDispatch();

  const handleClick = (): void => {
    dispatch(isOpen ? setSideDrawerClose() : setSideDrawerOpen());
  };

  return (
    <button type="button" aria-expanded={isOpen} onClick={handleClick}>
      Menu
    </button>
  );
};

export { SideDrawerToggle };
```

Spec: `renderWithProviders`, state seeded from the slice, the store checked afterwards.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import appDataReducer, { setSideDrawerOpen } from '@/store/app/app-data.slice';
import { SideDrawerToggle } from '@/components/side-drawer-toggle/side-drawer-toggle.component';

describe('SideDrawerToggle', () => {
  it('closes an open side drawer', async () => {
    const { store, user } = renderWithProviders(<SideDrawerToggle />, {
      preloadedState: { appData: appDataReducer(undefined, setSideDrawerOpen()) },
    });

    await user.click(screen.getByRole('button', { name: 'Menu' }));

    expect(store.getState().appData.sideDrawer.isOpen).toBe(false);
  });
});
```

## `_app` (with logic, app-level state)

`src/components/_app/overlay/overlay.component.tsx`: wraps an app-level state (`appData.isOverlayPresent`). It reads
it with `useAppSelector` and changes it only through the app-wide slice action.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { setOverlayStatusFalse } from '@/store/app/app-data.slice';

const Overlay: React.FC = () => {
  const isOverlayPresent = useAppSelector((state) => state.appData.isOverlayPresent);
  const dispatch = useAppDispatch();

  const handleClick = (): void => {
    dispatch(setOverlayStatusFalse());
  };

  if (!isOverlayPresent) {
    return null;
  }

  return (
    <button type="button" aria-label="Close overlay" className="fixed inset-0 bg-black/50" onClick={handleClick} />
  );
};

export { Overlay };
```

Its spec follows the shared pattern: `renderWithProviders`, with `preloadedState` built from
`appDataReducer(undefined, setOverlayStatusTrue())`.

## Feature

`src/features/auth/components/user-profile-card/user-profile-card.component.tsx`. It holds no state, but it's a
feature component all the same, because it uses the `auth` feature's `IUser` type.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import type { IUser } from '@/features/auth/types/user.model';

type UserProfileCardProps = {
  user: IUser;
};

const UserProfileCard: React.FC<UserProfileCardProps> = ({ user }) => {
  return (
    <article>
      <h2>{user.profile.name}</h2>
      <p>{user.profile.email}</p>
    </article>
  );
};

export { UserProfileCard };
```

A feature component that reads and changes state:
`src/features/orders/components/order-table/order-table.component.tsx`. It loads the orders by dispatching the
slice's thunk when it mounts, and dispatches another thunk when a row reports a cancel. The `orders` slice and its
types come from the `store-slice` and `feature` skills' templates.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useEffect } from 'react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { cancelOrder, fetchOrders } from '@/features/orders/store/orders.slice';
import { OrderTableRow } from '@/features/orders/components/order-table/order-table-row.component';

const OrderTable: React.FC = () => {
  const dispatch = useAppDispatch();
  const orders = useAppSelector((state) => state.orders.orderList.items);
  const loadStatus = useAppSelector((state) => state.orders.orderList.status);

  // When the table mounts: load the orders.
  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  // When the user cancels an order in a row.
  const handleCancel = (orderId: string): void => {
    dispatch(cancelOrder(orderId));
  };

  if (loadStatus === 'idle' || loadStatus === 'loading') {
    return <p>Loading orders…</p>;
  }
  if (loadStatus === 'failed') {
    return <p role="alert">The orders couldn't be loaded.</p>;
  }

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
        {orders.map((order) => (
          <OrderTableRow key={order.id} order={order} onCancel={handleCancel} />
        ))}
      </tbody>
    </table>
  );
};

export { OrderTable };
```

Its spec renders it with `renderWithProviders` and answers the HTTP calls with MSW:

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/test-utils';
import { OrderTable } from '@/features/orders/components/order-table/order-table.component';
import type { IOrder } from '@/features/orders/types/order.model';

const order: IOrder = { id: '1', customerName: 'Ada', total: 42, status: 'pending' };

describe('OrderTable', () => {
  it('cancels an order', async () => {
    server.use(
      http.get('/api/orders', () => HttpResponse.json([order])),
      http.post('/api/orders/1/cancel', () => HttpResponse.json({ ...order, status: 'cancelled' })),
    );
    const { user } = renderWithProviders(<OrderTable />);

    const row = await screen.findByRole('row', { name: /Ada/ });
    await user.click(within(row).getByRole('button', { name: 'Cancel' }));

    expect(await within(row).findByText('Cancelled')).toBeInTheDocument();
  });
});
```

## Child

`src/features/orders/components/order-table/order-table-row.component.tsx`, a part of `OrderTable`. It takes its
parent's kind, and only displays: props in, `onCancel` out.

```tsx
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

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
