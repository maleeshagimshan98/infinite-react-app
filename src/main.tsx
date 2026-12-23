/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { InfiniteReactAppError } from '@/app/errors/infinite-react-app.error';
import { configureHttpClient } from '@/app/http/http-client';
import { router } from '@/routes/routes';
import { AppProvider } from '@/providers';
import { store } from '@/store/store';
import { logOutUser } from '@/store/user/user.slice';

type RootContainer = HTMLElement & {
  _reactRoot?: ReturnType<typeof createRoot>;
};

// The HTTP client sends the logged-in user's access token. A 401 means the session is over: log the user out and
// open the login page, which brings the user back here afterwards. Not on an auth page: there a 401 is a failed login.
configureHttpClient({
  getAccessToken: () => store.getState().user.accessToken,
  onUnauthorized: () => {
    const { pathname, search } = router.state.location;
    if (pathname.startsWith('/auth')) {
      return;
    }
    store.dispatch(logOutUser());
    void router.navigate('/auth/login', { replace: true, state: { from: `${pathname}${search}` } });
  },
});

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
  throw new InfiniteReactAppError(`HTML element with the id 'app' is not found`);
}
