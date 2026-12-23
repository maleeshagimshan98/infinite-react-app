/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useState } from 'react';
import { Page } from '@/components/_app/page/page.component';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/button/button.component';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import axios from 'axios';

const ForgotPWView: React.FC = () => {
  const [email, setemail] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (): Promise<void> => {
    if (!email) {
      toast.warning('Email is required');
      return;
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/forgot-password`, {
        email,
      });

      if (response.data.code === 201) {
        const customerId = response.data.customerId;
        localStorage.setItem('customerId', customerId);

        toast.success('Verification code send sucessfully ');

        setTimeout(() => {
          navigate('/auth/resetPw', { state: { email } });
        }, 3000);
      } else if (response.status === 404) {
        toast.error('Email not found');
      }
    } catch {
      toast.error('Something went wrong. Please try again later.');
    }

    // navigate('/auth/verifyCode',{state:{email}});
  };

  return (
    <Page isDataLoading={false}>
      <ToastContainer />
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-start">
            <button onClick={() => navigate(-1)} className="mb-4 flex items-center text-black hover:text-blue-600">
              <ArrowLeft className="mr-2" />
            </button>
            <h2 className="mb-6 text-center text-4xl font-semibold" style={{ fontFamily: 'Segoe UI' }}>
              Forgotten Password
            </h2>
          </div>

          <h4 className="mb-6 text-center text-sm" style={{ fontFamily: 'Segoe UI' }}>
            It seems like you've forgotten your password. No worries, we've got your back! <br />
            To regain access to your account,simply enter the email below
          </h4>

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
                value={email}
                onChange={(e) => setemail(e.target.value)}
              />
            </div>

            <Button label="Proceed" type="submit" />
          </form>
        </div>
      </div>
    </Page>
  );
};

export { ForgotPWView };
