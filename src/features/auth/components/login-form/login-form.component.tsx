/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Button } from '@/components/button/button.component';
import { getRedirectPath } from '@/features/auth/utils/login-redirect.utils';
import type { LoginFormCredentials } from '@/features/auth/types/login-credentials.model';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { loginUser } from '@/store/user/user.slice';

/**
 * The login form. It logs the user in through the `loginUser` thunk, then opens the page the user was sent away from
 * (or the home page). Problems show as toasts, so it needs a `ToastContainer` above it.
 */
const LoginForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [credentials, setCredentials] = useState<LoginFormCredentials>({ email: '', password: '' });

  const logIn = async (): Promise<void> => {
    if (!credentials.email || !credentials.password) {
      toast.error('Please fill up all fields');
      return;
    }

    try {
      // unwrap() returns the fulfilled payload, or throws the message the thunk passed to rejectWithValue.
      await dispatch(loginUser(credentials)).unwrap();
      navigate(getRedirectPath(location.state), { replace: true });
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Unexpected error occurred.');
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    void logIn();
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label className="mb-1 block text-gray-700" htmlFor="email">
          Email
        </label>
        <input
          type="email"
          id="email"
          placeholder="someone@example.com"
          className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          value={credentials.email}
          onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
        />
      </div>

      <div className="mb-6">
        <label className="mb-1 block text-gray-700" htmlFor="password">
          Password
        </label>
        <input
          type="password"
          id="password"
          placeholder="Enter your password"
          className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          value={credentials.password}
          onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
        />
      </div>

      <div className="mb-4 text-right">
        <Link to="/auth/forgotPw" className="text-sm text-blue-500 hover:underline">
          Forgot password?
        </Link>
      </div>

      <Button label="Login" type="submit" />

      <div className="mt-6 text-center">
        <p className="text-sm font-semibold text-gray-600">
          Don't have an account?{' '}
          <Link to="/auth/signup" className="font-medium text-blue-600 hover:underline">
            Signup
          </Link>
        </p>
      </div>
    </form>
  );
};

export { LoginForm };
