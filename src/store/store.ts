/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { combineReducers, configureStore } from '@reduxjs/toolkit';
import appDataReducer from '@/store/app/app-data.slice';
import userReducer from '@/store/user/user.slice';

const rootReducer = combineReducers({
  appData: appDataReducer,
  user: userReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/** The store the app uses. Tests create their own with `setupStore`. */
export const store = configureStore({
  reducer: rootReducer,
});

export type AppStore = typeof store;
export type AppDispatch = AppStore['dispatch'];

/**
 * Creates a new store, optionally seeded with state. Tests call this so that each test gets its own store.
 */
export const setupStore = (preloadedState?: Partial<RootState>): AppStore =>
  configureStore({
    reducer: rootReducer,
    ...(preloadedState === undefined ? {} : { preloadedState }),
  });
