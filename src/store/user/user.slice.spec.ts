/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupStore } from '@/store/store';
import userReducer, {
  logOutUser,
  loginUser,
  setAccessToken,
  setCurrentUser,
  setRefreshToken,
  type IUserState,
} from '@/store/user/user.slice';
import { server } from '@/test/msw/server';

const getInitialState = (): IUserState => userReducer(undefined, { type: 'unknown' });

const credentials = { email: 'ada@example.com', password: 'secret' };

describe('user slice', () => {
  it('starts with no user, no tokens and no login request', () => {
    expect(getInitialState()).toEqual({
      currentUser: null,
      accessToken: '',
      refreshToken: '',
      login: { status: 'idle' },
    });
  });

  it('sets the current user', () => {
    const state = userReducer(getInitialState(), setCurrentUser({ id: '7', name: 'Ada' }));

    expect(state.currentUser).toEqual({ id: '7', name: 'Ada' });
  });

  it('sets the access token', () => {
    const state = userReducer(getInitialState(), setAccessToken('access-1'));

    expect(state.accessToken).toBe('access-1');
  });

  it('sets the refresh token', () => {
    const state = userReducer(getInitialState(), setRefreshToken('refresh-1'));

    expect(state.refreshToken).toBe('refresh-1');
  });

  it('clears the user and both tokens on log out', () => {
    const loggedIn = [
      setCurrentUser({ id: '7', name: 'Ada' }),
      setAccessToken('access-1'),
      setRefreshToken('refresh-1'),
    ].reduce(userReducer, getInitialState());

    expect(userReducer(loggedIn, logOutUser())).toEqual(getInitialState());
  });

  describe('loginUser', () => {
    beforeEach(() => {
      vi.stubEnv('VITE_API_URL', '/api');
    });

    it('records the request while it runs, and clears an earlier error', () => {
      const failed = userReducer(getInitialState(), loginUser.rejected(null, 'request-1', credentials, 'Nope'));

      const state = userReducer(failed, loginUser.pending('request-2', credentials));

      expect(state.login).toEqual({ status: 'loading' });
    });

    it('stores the user and the access token', () => {
      const state = userReducer(
        getInitialState(),
        loginUser.fulfilled({ id: '7', token: 'abc' }, 'request-1', credentials),
      );

      expect(state.currentUser).toEqual({ id: '7', name: '' });
      expect(state.accessToken).toBe('abc');
      expect(state.login).toEqual({ status: 'succeeded' });
    });

    it('stores the message passed to rejectWithValue', () => {
      const state = userReducer(
        getInitialState(),
        loginUser.rejected(null, 'request-1', credentials, 'Invalid credentials'),
      );

      expect(state.login).toEqual({ status: 'failed', error: 'Invalid credentials' });
      expect(state.currentUser).toBeNull();
    });

    it('logs the user in through the API', async () => {
      server.use(
        http.post('/api/auth/login', () =>
          HttpResponse.json({ status: 'ok', code: 201, data: [{ id: '7', token: 'abc' }] }),
        ),
      );
      const store = setupStore();

      await store.dispatch(loginUser(credentials));

      expect(store.getState().user.currentUser).toEqual({ id: '7', name: '' });
      expect(store.getState().user.accessToken).toBe('abc');
      expect(store.getState().user.login.status).toBe('succeeded');
    });

    it('rejects a 401 with "Invalid credentials"', async () => {
      server.use(http.post('/api/auth/login', () => new HttpResponse(null, { status: 401 })));
      const store = setupStore();

      await expect(store.dispatch(loginUser(credentials)).unwrap()).rejects.toBe('Invalid credentials');
      expect(store.getState().user.login).toEqual({ status: 'failed', error: 'Invalid credentials' });
    });

    it('rejects other server errors with a general message', async () => {
      server.use(http.post('/api/auth/login', () => new HttpResponse(null, { status: 500 })));
      const store = setupStore();

      await expect(store.dispatch(loginUser(credentials)).unwrap()).rejects.toBe(
        'Something went wrong. Please try again.',
      );
    });
  });
});
