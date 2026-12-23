/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { Link, useRouteError } from 'react-router-dom';
import { getRouteErrorMessage } from '@/components/route-error/route-error.utils';

/**
 * A route's `ErrorBoundary`: what shows in place of a view that threw. On a route inside a layout it shows inside the
 * layout, so the side menu and app bar stay. Its look waits on the styling decisions (error states are _TBD_).
 */
const RouteError: React.FC = () => {
  const error = useRouteError();

  return (
    <div className="flex flex-col items-start gap-4">
      <h1>Something went wrong</h1>
      <p>{getRouteErrorMessage(error)}</p>
      <Link to="/">Go to the home page</Link>
    </div>
  );
};

export { RouteError };
