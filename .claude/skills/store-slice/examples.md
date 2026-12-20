# Store slice templates

Copy the template you need, then rename it. Each one follows every rule in [SKILL.md](SKILL.md). The `orders` slice
is an illustration whose state shape is made up to show the pattern: real state shapes come from the user.

## A slice with its own actions

A trimmed excerpt of `src/store/app/app-data.slice.ts`, with one action that takes a payload and one that doesn't:

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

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

## A feature slice with thunks

`src/features/orders/store/orders.slice.ts`. The thunks call the feature's service; `extraReducers` records the data
and each request's progress. The service's methods return the response data:

```ts
orderService.fetchOrders(): Promise<IOrder[]>
orderService.cancelOrder(orderId: string): Promise<IOrder>
```

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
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

export const fetchOrders = createAsyncThunk('orders/fetchOrders', async (): Promise<IOrder[]> => {
  return orderService.fetchOrders();
});

export const cancelOrder = createAsyncThunk('orders/cancelOrder', async (orderId: string): Promise<IOrder> => {
  return orderService.cancelOrder(orderId);
});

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
        state.orderList.error = action.error.message;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const index = state.orderList.items.findIndex((order) => order.id === action.payload.id);
        if (index !== -1) {
          state.orderList.items[index] = action.payload;
        }
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.orderList.error = action.error.message;
      });
  },
});

export default ordersSlice.reducer;
```

- Dispatching `fetchOrders()` dispatches `orders/fetchOrders/pending`, calls the service, then dispatches
  `…/fulfilled` with the data as the payload, or `…/rejected` with the error.
- `cancelOrder.pending` isn't handled, so nothing changes while the request runs.

## Register it

In `src/store/store.ts`, under the key components read (`state.orders.…`):

```ts
import ordersReducer from '@/features/orders/store/orders.slice';

const rootReducer = combineReducers({
  appData: appDataReducer,
  orders: ordersReducer,
});
```

## The spec

`src/features/orders/store/orders.slice.spec.ts`: the reducer on its own, with lifecycle actions built by the thunk's
action creators, then the whole thunk on a real store with MSW answering the HTTP call.

```ts
/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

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
  it('marks the list as loading while orders are fetched', () => {
    const state = ordersReducer(getInitialState(), fetchOrders.pending('request-1'));

    expect(state.orderList.status).toBe('loading');
  });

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

A slice with only its own actions needs only the first kind of test:

```ts
const state = appDataReducer(undefined, setAppBarTitle('Orders'));
expect(state.appBar.title).toBe('Orders');
```
