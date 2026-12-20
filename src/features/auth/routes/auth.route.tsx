/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { RouteObject } from 'react-router-dom';
import { LoginView, LogoutView, SignupView, ForgotPWView, VerifyCodeView, ResetPWView } from '@/features/auth/views';

export const authRoutes: RouteObject[] = [
  {
    path: '/auth/login',
    element: <LoginView />,
  },
  {
    path: '/auth/logout',
    element: <LogoutView />,
  },
  {
    path: '/auth/signup',
    element: <SignupView />,
  },
  {
    path: '/auth/forgotPw',
    element: <ForgotPWView />,
  },
  {
    path: '/auth/verifyCode',
    element: <VerifyCodeView />,
  },
  {
    path: '/auth/resetPw',
    element: <ResetPWView />,
  },
];
