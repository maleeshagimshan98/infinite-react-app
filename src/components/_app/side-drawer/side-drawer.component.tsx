/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { ReactNode } from 'react';
import type React from 'react';
import cn from 'classnames';
import { useAppSelector } from '@/hooks/useAppSelector';

export type SideDrawerProps = {
  children?: ReactNode;
};

export const SideDrawer: React.FC<SideDrawerProps> = ({ children }) => {
  const isOpen = useAppSelector((state) => state.appData.sideDrawer.isOpen);
  return (
    isOpen && (
      <div className={cn(`relative min-h-screen w-75 p-4 shadow-lg transition-all duration-300`)}>{children}</div>
    )
  );
};
