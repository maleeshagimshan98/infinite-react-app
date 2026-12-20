/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { IBreadcrumb } from '@/components/_app/breadcrumb/breadcrumb.types';

export interface IAuthUser {
  id: string;
  name: string;
}

export interface IAppBarState {
  position: 'TOP' | 'BOTTOM';
  title?: string | undefined;
  showBackButton: boolean;
  breadcrumb: IBreadcrumb[];
  data?: Record<string, unknown> | undefined;
}

export interface ISideDrawerState {
  isOpen: boolean;
}

export interface IAppDataState {
  user?: IAuthUser;
  appBar: IAppBarState;
  sideDrawer: ISideDrawerState;
  isOverlayPresent: boolean;
}

/**
 * Initial breadcumb object
 *
 * @type {IBreadcrumb}
 */
const initialBreadcrumb: IBreadcrumb = {
  label: 'Home',
  path: '/',
};

/**
 * Initial app bar state
 *
 * @type {IAppBarState}
 */
const initialAppBarState: IAppBarState = {
  position: 'TOP',
  title: 'Home State',
  showBackButton: true,
  breadcrumb: [initialBreadcrumb],
};

/**
 * Intial side drawer state
 *
 * @type {ISideDrawerState}
 */
const initialSideDrawerState: ISideDrawerState = {
  isOpen: false,
};

/**
 * Initial app data state
 *
 * @type {IAppDataState}
 */
const initialAppDataState: IAppDataState = {
  appBar: initialAppBarState,
  sideDrawer: initialSideDrawerState,
  isOverlayPresent: false,
};

export const appDataSlice = createSlice({
  name: 'appdata',
  initialState: initialAppDataState,
  reducers: {
    setAppBarData(state, action: PayloadAction<Partial<IAppBarState>>) {
      state.appBar = {
        ...state.appBar,
        ...action.payload,
      };
    },
    setAppBarBreadcrumb(state, action: PayloadAction<IBreadcrumb[]>) {
      state.appBar.breadcrumb = action.payload;
    },
    setAppBarTitle(state, action: PayloadAction<string | undefined>) {
      state.appBar.title = action.payload;
    },
    setAppBarPosition(state, action: PayloadAction<IAppBarState['position']>) {
      state.appBar.position = action.payload;
    },
    setAppBarShowBackButton(state, action: PayloadAction<boolean>) {
      state.appBar.showBackButton = action.payload;
    },
    setAppBarExtraData(state, action: PayloadAction<Record<string, unknown>>) {
      state.appBar.data = action.payload;
    },
    setSideDrawerOpen(state) {
      state.sideDrawer.isOpen = true;
    },
    setSideDrawerClose(state) {
      state.sideDrawer.isOpen = false;
    },
    setOverlayStatusTrue(state) {
      state.isOverlayPresent = true;
    },
    setOverlayStatusFalse(state) {
      state.isOverlayPresent = false;
    },
  },
});

export const {
  setAppBarData,
  setAppBarBreadcrumb,
  setAppBarTitle,
  setAppBarPosition,
  setAppBarShowBackButton,
  setAppBarExtraData,
  setSideDrawerOpen,
  setSideDrawerClose,
  setOverlayStatusTrue,
  setOverlayStatusFalse,
} = appDataSlice.actions;

export default appDataSlice.reducer;
