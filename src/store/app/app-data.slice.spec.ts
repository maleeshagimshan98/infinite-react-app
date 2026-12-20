/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import appDataReducer, {
  setAppBarTitle,
  setSideDrawerClose,
  setSideDrawerOpen,
  type IAppDataState,
} from '@/store/app/app-data.slice';

const getInitialState = (): IAppDataState => appDataReducer(undefined, { type: 'unknown' });

describe('appData slice', () => {
  it('starts with the side drawer closed and no user', () => {
    const state = getInitialState();

    expect(state.sideDrawer.isOpen).toBe(false);
    expect(state.user).toBeUndefined();
    expect(state.isOverlayPresent).toBe(false);
  });

  it('sets the app bar title', () => {
    const state = appDataReducer(getInitialState(), setAppBarTitle('Orders'));

    expect(state.appBar.title).toBe('Orders');
  });

  it('opens and closes the side drawer', () => {
    const opened = appDataReducer(getInitialState(), setSideDrawerOpen());
    expect(opened.sideDrawer.isOpen).toBe(true);

    const closed = appDataReducer(opened, setSideDrawerClose());
    expect(closed.sideDrawer.isOpen).toBe(false);
  });
});
