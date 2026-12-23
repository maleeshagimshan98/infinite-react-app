/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { configureHttpClient } from '@/app/http/http-client';
import { LogoutView } from '@/features/auth/views/logout.view';
import { setupStore } from '@/store/store';
import userReducer, { setAccessToken, setCurrentUser, type IUserState } from '@/store/user/user.slice';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/test-utils';

const getInitialUserState = (): IUserState => userReducer(undefined, { type: 'unknown' });

describe('LogoutView', () => {
  it('logs out once with the stored access token, then clears the user slice', async () => {
    vi.stubEnv('VITE_API_URL', '/api');
    const authorizationHeaders: (string | null)[] = [];
    server.use(
      http.get('/api/auth/logout', ({ request }) => {
        authorizationHeaders.push(request.headers.get('Authorization'));
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const loggedInUser = userReducer(
      userReducer(getInitialUserState(), setCurrentUser({ id: '7', name: 'Ada' })),
      setAccessToken('abc'),
    );

    const store = setupStore({ user: loggedInUser });
    // As src/main.tsx does: the HTTP client sends the store's access token.
    configureHttpClient({ getAccessToken: () => store.getState().user.accessToken });

    renderWithProviders(<LogoutView />, { store });

    expect(await screen.findByText('Logout sucessfull')).toBeInTheDocument();
    expect(store.getState().user).toEqual(getInitialUserState());
    expect(authorizationHeaders).toEqual(['Bearer abc']);
  });
});
