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
      className={cn('shadow-lg', {
        'top-0': position === 'TOP',
      })}
    >
      {children}
    </div>
  );
};

export { AppBarWrapper };
