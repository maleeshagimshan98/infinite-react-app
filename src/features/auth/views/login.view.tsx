/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useState } from 'react';
import { Page } from '@/components/_app/page/page.component';
import { Link } from 'react-router-dom';
import { Button } from '@/components/button/button.component';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { setAccessToken, setCurrentUser } from '@/store/user/user.slice';

const LoginView: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [credentials, setCredentials] = useState({ email: '', password: '' });

  const handleLogin = async (): Promise<void> => {
    const { email, password } = credentials;

    if (!email && !password) {
      toast.error('Please fill up all fields');
      return;
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, {
        email,
        password,
      });

      if (response.data.status === 'ok' && response.data.code === 201) {
        const customerId = response.data.data[0].id;
        const token = response.data.data[0].token;

        // The login response carries no name yet (see Docs/BACKLOG.yml).
        dispatch(setCurrentUser({ id: customerId, name: '' }));
        dispatch(setAccessToken(token));

        toast.success('Login successful');

        setTimeout(() => {
          navigate('/');
        }, 3000);
      } else if (response.data.status === 'error' && response.data.code === 401) {
        toast.error('Failed to perform requested action');
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const status = error.response.status;

        if (status === 401) {
          toast.error('Invalid credentials');
        } else {
          toast.error('Something went wrong. Please try again.');
        }
      } else {
        toast.error('Unexpected error occurred.');
      }
    }
  };

  return (
    <Page isDataLoading={false}>
      <ToastContainer />
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-center text-4xl font-semibold" style={{ fontFamily: 'Segoe UI' }}>
            Login
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}
          >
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
        </div>
      </div>
    </Page>
  );
};

export { LoginView };
