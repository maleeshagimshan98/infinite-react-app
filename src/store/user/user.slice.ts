/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface IAuthUser {
  id: string;
  name: string;
}

export interface IUserState {
  currentUser: IAuthUser | null;
  accessToken: string;
  refreshToken: string;
}

/**
 * Initial user state: nobody is logged in.
 *
 * @type {IUserState}
 */
const initialUserState: IUserState = {
  currentUser: null,
  accessToken: '',
  refreshToken: '',
};

export const userSlice = createSlice({
  name: 'user',
  initialState: initialUserState,
  reducers: {
    setCurrentUser(state, action: PayloadAction<IAuthUser>) {
      state.currentUser = action.payload;
    },
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
    },
    setRefreshToken(state, action: PayloadAction<string>) {
      state.refreshToken = action.payload;
    },
    logOutUser() {
      return initialUserState;
    },
  },
});

export const { setCurrentUser, setAccessToken, setRefreshToken, logOutUser } = userSlice.actions;

export default userSlice.reducer;
