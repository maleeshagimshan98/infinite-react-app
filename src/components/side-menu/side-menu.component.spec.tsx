/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import appDataReducer, { setSideDrawerOpen, type IAppDataState } from '@/store/app/app-data.slice';
import userReducer, { setCurrentUser } from '@/store/user/user.slice';
import { SideMenu } from '@/components/side-menu/side-menu.component';
import { renderWithProviders } from '@/test/test-utils';

/** App data with the side drawer open, built from the slice's own initial state. */
const openDrawerState = (): IAppDataState => appDataReducer(undefined, setSideDrawerOpen());

describe('SideMenu', () => {
  it('hides the menu while the side drawer is closed', () => {
    renderWithProviders(<SideMenu />);

    expect(screen.queryByRole('link', { name: 'Home' })).not.toBeInTheDocument();
  });

  it('shows the app name from VITE_APP_NAME', () => {
    vi.stubEnv('VITE_APP_NAME', 'Test App');

    renderWithProviders(<SideMenu />, { preloadedState: { appData: openDrawerState() } });

    expect(screen.getByRole('heading', { name: 'Test App' })).toBeInTheDocument();
  });

  it('offers Login when no user is signed in', () => {
    renderWithProviders(<SideMenu />, { preloadedState: { appData: openDrawerState() } });

    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/auth/login');
    expect(screen.queryByRole('link', { name: 'Logout' })).not.toBeInTheDocument();
  });

  it('offers Logout when a user is signed in', () => {
    const user = userReducer(undefined, setCurrentUser({ id: '1', name: 'Ada' }));

    renderWithProviders(<SideMenu />, { preloadedState: { appData: openDrawerState(), user } });

    expect(screen.getByRole('link', { name: 'Logout' })).toHaveAttribute('href', '/auth/logout');
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument();
  });

  it('closes the side drawer when the close button is clicked', async () => {
    const { store, user } = renderWithProviders(<SideMenu />, { preloadedState: { appData: openDrawerState() } });

    await user.click(screen.getByRole('button', { name: 'Close side menu' }));

    expect(store.getState().appData.sideDrawer.isOpen).toBe(false);
    expect(screen.queryByRole('button', { name: 'Close side menu' })).not.toBeInTheDocument();
  });

  it('closes the side drawer when a menu item is clicked', async () => {
    const { store, user } = renderWithProviders(<SideMenu />, { preloadedState: { appData: openDrawerState() } });

    await user.click(screen.getByRole('link', { name: 'Home' }));

    expect(store.getState().appData.sideDrawer.isOpen).toBe(false);
    expect(screen.queryByRole('link', { name: 'Home' })).not.toBeInTheDocument();
  });
});
