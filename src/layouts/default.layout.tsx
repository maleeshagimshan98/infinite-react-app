/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { SideMenu } from '@/components/side-menu/side-menu.component';
import { AppBar } from '@/components/app-bar/app-bar.component';

type DefaultLayoutProps = {
  children: React.ReactNode;
};

const DefaultLayout: React.FC<DefaultLayoutProps> = ({ children }) => {
  return (
    <div className="flex min-h-screen">
      <SideMenu />
      <div className="flex flex-1 flex-col">
        <AppBar />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
};

export { DefaultLayout };
