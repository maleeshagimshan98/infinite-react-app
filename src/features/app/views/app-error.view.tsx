/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { Page } from '@/components/_app/page/page.component';
import { RouteError } from '@/components/route-error/route-error.component';

/**
 * The global error page: the root route's `ErrorBoundary`. It shows, on its own, any error that no route below the
 * root catches, a layout's included.
 */
const AppErrorView: React.FC = () => {
  return (
    <Page>
      <main className="flex min-h-screen flex-col items-center justify-center p-6">
        <RouteError />
      </main>
    </Page>
  );
};

export { AppErrorView };
