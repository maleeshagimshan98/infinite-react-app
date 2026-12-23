/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { HttpError } from '@/app/errors/http.error';
import { userService } from '@/features/auth/api/user.service';
import type { LoginFormCredentials } from '@/features/auth/types/login-credentials.model';
import type { ILoginResult } from '@/features/auth/types/login-result.model';

export interface IAuthUser {
  id: string;
  name: string;
}

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface ILoginState {
  status: RequestStatus;
  error?: string | undefined;
}

export interface IUserState {
  currentUser: IAuthUser | null;
  accessToken: string;
  refreshToken: string;
  login: ILoginState;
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
  login: { status: 'idle' },
};

/** The message the login form shows for a failed login. */
const getLoginErrorMessage = (error: unknown): string => {
  if (error instanceof HttpError) {
    return error.status === 401 ? 'Invalid credentials' : 'Something went wrong. Please try again.';
  }
  return 'Unexpected error occurred.';
};

/**
 * Logs the user in. On success the user and the access token go into the store. A failed login rejects with the
 * message to show (`rejectWithValue`), which `unwrap()` throws to the caller.
 */
export const loginUser = createAsyncThunk<ILoginResult, LoginFormCredentials, { rejectValue: string }>(
  'user/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      return await userService.login(credentials);
    } catch (error) {
      return rejectWithValue(getLoginErrorMessage(error));
    }
  },
);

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
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.login = { status: 'loading' };
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        // The login reply carries no name yet (see Docs/BACKLOG.yml).
        state.currentUser = { id: action.payload.id, name: '' };
        state.accessToken = action.payload.token;
        state.login = { status: 'succeeded' };
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.login = { status: 'failed', error: action.payload ?? action.error.message };
      });
  },
});

export const { setCurrentUser, setAccessToken, setRefreshToken, logOutUser } = userSlice.actions;

export default userSlice.reducer;
