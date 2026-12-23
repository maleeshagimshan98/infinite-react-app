/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { createRootRoute } from '@/features/app/routes';
import { homeRoutes } from '@/features/home/routes';
import { authRoutes } from '@/features/auth/routes';
import { DefaultLayout } from '@/layouts/default.layout';
import { AuthLayout } from '@/layouts/auth.layout';

/**
 * The route tree. The root route catches errors and unknown URLs (see `createRootRoute`). Each layout route renders
 * its feature routes through its `<Outlet />`: the app under `/` in `DefaultLayout`, the auth pages under `/auth` in
 * `AuthLayout`.
 */
export const routes: RouteObject[] = [
  createRootRoute([
    { path: '/', Component: DefaultLayout, children: homeRoutes },
    { path: '/auth', Component: AuthLayout, children: authRoutes },
  ]),
];

export const router = createBrowserRouter(routes);
