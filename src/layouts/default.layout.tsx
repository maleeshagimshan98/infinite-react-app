/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useMediaQuery } from '@uidotdev/usehooks';
import { SideMenu } from '@/components/side-menu/side-menu.component';
import { AppBar } from '@/components/app-bar/app-bar.component';
import { sideDrawerPushQuery } from '@/components/_app/side-drawer/side-drawer.utils';
import { useAppSelector } from '@/hooks/useAppSelector';
import type { IAppBarState } from '@/store/app/app-data.slice';

type DefaultLayoutProps = {
  children: React.ReactNode;
};

const DefaultLayout: React.FC<DefaultLayoutProps> = ({ children }) => {
  const appBarPosition: IAppBarState['position'] = useAppSelector((state) => state.appData.appBar.position);
  const isSideDrawerOpen = useAppSelector((state) => state.appData.sideDrawer.isOpen);
  const isSideDrawerPushing = useMediaQuery(sideDrawerPushQuery);
  // While the side drawer overlays the page (below lg), the page can't be focused, clicked or read.
  const isPageBlocked = isSideDrawerOpen && !isSideDrawerPushing;

  // The app bar sits in the page column, so it narrows with the page when the side drawer pushes it aside. It's
  // rendered above or below main so the DOM order (and tab order) matches where it shows.
  return (
    <div className="flex min-h-screen">
      <SideMenu />
      <div inert={isPageBlocked} aria-hidden={isPageBlocked} className="flex min-w-0 flex-1 flex-col">
        {appBarPosition === 'TOP' && <AppBar />}
        <main className="flex-1 p-6">{children}</main>
        {appBarPosition === 'BOTTOM' && <AppBar />}
      </div>
    </div>
  );
};

export { DefaultLayout };
