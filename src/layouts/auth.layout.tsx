/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { ReactNode } from 'react';
import type React from 'react';

type AuthLayoutProps = {
  children?: ReactNode;
};

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div id="auth-layout" className="bg-teal-500">
      {children}
    </div>
  );
};

export { AuthLayout };
