/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { Navigate, type RouteObject } from 'react-router-dom';
import { LoginView, LogoutView, SignupView, ForgotPWView, VerifyCodeView, ResetPWView } from '@/features/auth/views';
import { RouteError } from '@/components/route-error/route-error.component';

/** Children of the `/auth` route, so they render inside `AuthLayout`. Paths are relative to `/auth`. */
export const authRoutes: RouteObject[] = [
  {
    // /auth on its own opens the login page.
    index: true,
    element: <Navigate to="login" replace />,
  },
  {
    path: 'login',
    Component: LoginView,
    ErrorBoundary: RouteError,
  },
  {
    path: 'logout',
    Component: LogoutView,
    ErrorBoundary: RouteError,
  },
  {
    path: 'signup',
    Component: SignupView,
    ErrorBoundary: RouteError,
  },
  {
    path: 'forgotPw',
    Component: ForgotPWView,
    ErrorBoundary: RouteError,
  },
  {
    path: 'verifyCode',
    Component: VerifyCodeView,
    ErrorBoundary: RouteError,
  },
  {
    path: 'resetPw',
    Component: ResetPWView,
    ErrorBoundary: RouteError,
  },
];
