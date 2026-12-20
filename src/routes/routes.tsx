/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { homeRoutes } from '@/features/home/routes';
import { authRoutes } from '@/features/auth/routes';

const routes: RouteObject[] = [...homeRoutes, ...authRoutes];

const router = createBrowserRouter(routes);

export { router };
