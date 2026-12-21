/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { ReactNode } from 'react';
import type React from 'react';
import cn from 'classnames';

export type AppBarWrapperProps = {
  position: 'TOP' | 'BOTTOM';
  showBackButton: boolean;
  data?: Record<string, unknown>;
  children?: ReactNode;
};

const AppBarWrapper: React.FC<AppBarWrapperProps> = ({ position = 'TOP', children }) => {
  return (
    <div
      data-testid="app-bar-wrapper"
      className={cn('sticky z-30 shadow-lg', {
        'top-0': position === 'TOP',
        'bottom-0': position === 'BOTTOM',
      })}
    >
      {children}
    </div>
  );
};

export { AppBarWrapper };
