/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import userReducer, {
  logOutUser,
  setAccessToken,
  setCurrentUser,
  setRefreshToken,
  type IUserState,
} from '@/store/user/user.slice';

const getInitialState = (): IUserState => userReducer(undefined, { type: 'unknown' });

describe('user slice', () => {
  it('starts with no user and no tokens', () => {
    expect(getInitialState()).toEqual({ currentUser: null, accessToken: '', refreshToken: '' });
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
});
