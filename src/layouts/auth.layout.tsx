/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { Outlet } from 'react-router-dom';

/** The layout of the auth pages (login, signup, …): the matching child route, with no side menu or app bar. */
const AuthLayout: React.FC = () => {
  return (
    <div id="auth-layout" className="bg-teal-500">
      <Outlet />
    </div>
  );
};

export { AuthLayout };
