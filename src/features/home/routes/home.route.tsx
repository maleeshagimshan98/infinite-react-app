/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { RouteObject } from 'react-router-dom';
import { HomeView, TestView } from '@/features/home/views';
import { DefaultLayout } from '@/layouts/default.layout';
import { PageUnderConstruction } from '@/components/_app/page-under-construction/page-under-construction.component';

export const homeRoutes: RouteObject[] = [
  {
    path: '/',
    element: <HomeView />,
  },
  {
    path: '/test',
    element: <TestView />,
  },
  {
    path: '/under-construction',
    element: (
      <DefaultLayout>
        <PageUnderConstruction />
      </DefaultLayout>
    ),
  },
];
