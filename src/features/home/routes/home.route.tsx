/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { RouteObject } from 'react-router-dom';
import { HomeView, TestView } from '@/features/home/views';
import { PageUnderConstruction } from '@/components/_app/page-under-construction/page-under-construction.component';
import { RouteError } from '@/components/route-error/route-error.component';

/** Children of the `/` route, so they render inside `DefaultLayout`. Paths are relative to `/`. */
export const homeRoutes: RouteObject[] = [
  {
    index: true,
    Component: HomeView,
    ErrorBoundary: RouteError,
  },
  {
    path: 'test',
    Component: TestView,
    ErrorBoundary: RouteError,
  },
  {
    path: 'under-construction',
    Component: PageUnderConstruction,
    ErrorBoundary: RouteError,
  },
];
