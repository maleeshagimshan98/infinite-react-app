/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { ToastContainer } from 'react-toastify';
import { Page } from '@/components/_app/page/page.component';
import { LoginForm } from '@/features/auth/components/login-form/login-form.component';

const LoginView: React.FC = () => {
  return (
    <Page isDataLoading={false}>
      <ToastContainer />
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-center text-4xl font-semibold" style={{ fontFamily: 'Segoe UI' }}>
            Login
          </h2>
          <LoginForm />
        </div>
      </div>
    </Page>
  );
};

export { LoginView };
