/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/routes/routes';
import { AppProvider } from '@/providers';

type RootContainer = HTMLElement & {
  _reactRoot?: ReturnType<typeof createRoot>;
};

const appElement = document.getElementById('app') as RootContainer | null;

const App: React.FC = () => {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  );
};

if (appElement) {
  const appRoot = appElement._reactRoot ?? (appElement._reactRoot = createRoot(appElement));
  appRoot.render(<App />);
} else {
  throw new Error(`HTML element with the id 'app' is not found`);
}
