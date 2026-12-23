/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { RouteObject } from 'react-router-dom';
import { AppErrorView, NotFoundView } from '@/features/app/views';

/**
 * The root of the route tree, around the layout routes in `children`. Its `ErrorBoundary` (`AppErrorView`) catches
 * any error that no route below it catches, layouts included. A URL that no route matches renders `NotFoundView`,
 * outside every layout.
 */
export const createRootRoute = (children: RouteObject[]): RouteObject => ({
  ErrorBoundary: AppErrorView,
  children: [...children, { path: '*', Component: NotFoundView }],
});
