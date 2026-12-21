/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import { act, screen } from '@testing-library/react';
import appDataReducer, { setSideDrawerClose, setSideDrawerOpen } from '@/store/app/app-data.slice';
import { SideDrawer } from '@/components/_app/side-drawer/side-drawer.component';
import { stubMatchMedia } from '@/test/match-media';
import { renderWithProviders } from '@/test/test-utils';

const drawerContent = <button type="button">Drawer action</button>;

const openDrawerState = { appData: appDataReducer(undefined, setSideDrawerOpen()) };

describe('SideDrawer', () => {
  it('shows its children while the side drawer is open', () => {
    renderWithProviders(<SideDrawer>{drawerContent}</SideDrawer>, { preloadedState: openDrawerState });

    expect(screen.getByRole('button', { name: 'Drawer action' })).toBeInTheDocument();
  });

  it('keeps its children mounted but hidden while the side drawer is closed', () => {
    renderWithProviders(<SideDrawer>{drawerContent}</SideDrawer>);

    expect(screen.queryByRole('button', { name: 'Drawer action' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Drawer action', hidden: true })).toBeInTheDocument();
  });

  it('hides and shows the same children as the side drawer closes and opens', () => {
    const { store } = renderWithProviders(<SideDrawer>{drawerContent}</SideDrawer>, {
      preloadedState: openDrawerState,
    });
    const action = screen.getByRole('button', { name: 'Drawer action' });

    act(() => {
      store.dispatch(setSideDrawerClose());
    });
    expect(screen.queryByRole('button', { name: 'Drawer action' })).not.toBeInTheDocument();

    act(() => {
      store.dispatch(setSideDrawerOpen());
    });
    expect(screen.getByRole('button', { name: 'Drawer action' })).toBe(action);
  });

  describe('below lg (overlay)', () => {
    it('closes when Escape is pressed', async () => {
      const { store, user } = renderWithProviders(<SideDrawer>{drawerContent}</SideDrawer>, {
        preloadedState: openDrawerState,
      });

      await user.keyboard('{Escape}');

      expect(store.getState().appData.sideDrawer.isOpen).toBe(false);
    });

    it('closes when the backdrop is clicked', async () => {
      const { store, user } = renderWithProviders(<SideDrawer>{drawerContent}</SideDrawer>, {
        preloadedState: openDrawerState,
      });

      await user.click(screen.getByTestId('side-drawer-backdrop'));

      expect(store.getState().appData.sideDrawer.isOpen).toBe(false);
    });

    it('moves focus into the drawer when it opens and gives it back when it closes', async () => {
      const { store, user } = renderWithProviders(
        <>
          <button type="button">Open menu</button>
          <SideDrawer>{drawerContent}</SideDrawer>
        </>,
      );
      const toggle = screen.getByRole('button', { name: 'Open menu' });
      await user.click(toggle);

      act(() => {
        store.dispatch(setSideDrawerOpen());
      });
      expect(screen.getByRole('button', { name: 'Drawer action' })).toHaveFocus();

      await user.keyboard('{Escape}');
      expect(toggle).toHaveFocus();
    });

    it('locks page scroll while it is open', () => {
      const { store } = renderWithProviders(<SideDrawer>{drawerContent}</SideDrawer>);

      act(() => {
        store.dispatch(setSideDrawerOpen());
      });
      expect(document.body).toHaveStyle({ overflow: 'hidden' });

      act(() => {
        store.dispatch(setSideDrawerClose());
      });
      expect(document.body).not.toHaveStyle({ overflow: 'hidden' });
    });
  });

  describe('from lg up (push)', () => {
    it('stays open when Escape is pressed', async () => {
      stubMatchMedia(true);
      const { store, user } = renderWithProviders(<SideDrawer>{drawerContent}</SideDrawer>, {
        preloadedState: openDrawerState,
      });

      await user.keyboard('{Escape}');

      expect(store.getState().appData.sideDrawer.isOpen).toBe(true);
    });

    it('leaves focus and page scroll alone when it opens', async () => {
      stubMatchMedia(true);
      const { store, user } = renderWithProviders(
        <>
          <button type="button">Open menu</button>
          <SideDrawer>{drawerContent}</SideDrawer>
        </>,
      );
      const toggle = screen.getByRole('button', { name: 'Open menu' });
      await user.click(toggle);

      act(() => {
        store.dispatch(setSideDrawerOpen());
      });

      expect(toggle).toHaveFocus();
      expect(document.body).not.toHaveStyle({ overflow: 'hidden' });
    });
  });
});
