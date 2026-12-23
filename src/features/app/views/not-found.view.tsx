/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { Link } from 'react-router-dom';
import { Page } from '@/components/_app/page/page.component';

/** What a URL that no route matches shows: on its own, with no layout, so it reads the same for signed-out users. */
const NotFoundView: React.FC = () => {
  return (
    <Page>
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <h1>Page not found</h1>
        <p>There's no page at this address.</p>
        <Link to="/">Go to the home page</Link>
      </main>
    </Page>
  );
};

export { NotFoundView };
