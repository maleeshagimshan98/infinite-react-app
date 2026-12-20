/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { RouteObject } from 'react-router-dom';
import { HomeView, TestView } from '@/features/home/views';

export const homeRoutes: RouteObject[] = [
  {
    path: '/',
    element: <HomeView />,
  },
  {
    path: '/test',
    element: <TestView />,
  },
];
