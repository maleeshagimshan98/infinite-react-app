/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useState } from 'react';
import { Page } from '@/components/_app/page/page.component';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/button/button.component';
import { toast, ToastContainer } from 'react-toastify';
import axios from 'axios';

const ResetPWView: React.FC = () => {
  const [password, setPassword] = useState('');
  const [password_confirmation, setVerifyPassword] = useState('');
  const [verifycode, setverifycode] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  const isValidLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>/]/.test(password);
  const isMatch = password === password_confirmation;

  const isFormValid = isValidLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar && isMatch;

  const handleVerifyPassword = async (): Promise<void> => {
    if (!verifycode) {
      toast.error('Verification code is nedded');
    }
    if (!isFormValid) {
      toast.error('Please meet all password criteria and match the passwords.');
      return;
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/reset-password`, {
        email,
        verification_code: verifycode,
        password,
        password_confirmation,
      });

      if (response.status === 204) {
        toast.success('Password updated successfully!');
        setTimeout(() => navigate('/auth/login'), 3000);
      } else if (response.status === 400) {
        toast.error('Invalid code or Password mismatch');
      } else if (response.status === 403) {
        toast.error('Permission denied');
      } else if (response.status === 404) {
        toast.error('User email not found');
      }
    } catch {
      toast.error('Unexpected error');
    }

    // update the new password in database related to email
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
              Reset Password
            </h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyPassword();
            }}
          >
            <div className="mb-4">
              <label className="mb-1 block text-gray-700" htmlFor="email">
                Code
              </label>
              <input
                type="text"
                id="verify_code"
                placeholder="123456"
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={verifycode}
                onChange={(e) => setverifycode(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-gray-700">Password</label>
              <input
                type="password"
                placeholder="********"
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <label className="mt-4 mb-1 block text-gray-700">Re-enter Password</label>
              <input
                type="password"
                placeholder="********"
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={password_confirmation}
                onChange={(e) => setVerifyPassword(e.target.value)}
              />
            </div>

            <Button label="Reset Password" type="submit" />
          </form>

          <div className="mt-6 text-sm" style={{ fontFamily: 'Segoe UI' }}>
            <p className="mb-2 font-medium">Password must contain:</p>
            <ul className="list-inside list-disc space-y-1 text-gray-700">
              <li className={isValidLength ? 'text-green-600' : 'text-red-600'}>
                {isValidLength ? '✓' : '✗'} At least 8 characters
              </li>
              <li className={hasUpperCase ? 'text-green-600' : 'text-red-600'}>
                {hasUpperCase ? '✓' : '✗'} At least one uppercase letter
              </li>
              <li className={hasLowerCase ? 'text-green-600' : 'text-red-600'}>
                {hasLowerCase ? '✓' : '✗'} At least one lowercase letter
              </li>
              <li className={hasNumber ? 'text-green-600' : 'text-red-600'}>
                {hasNumber ? '✓' : '✗'} At least one number
              </li>
              <li className={hasSpecialChar ? 'text-green-600' : 'text-red-600'}>
                {hasSpecialChar ? '✓' : '✗'} At least one special character
              </li>
              <li className={isMatch ? 'text-green-600' : 'text-red-600'}>{isMatch ? '✓' : '✗'} Passwords match</li>
            </ul>
          </div>
        </div>
      </div>
    </Page>
  );
};

export { ResetPWView };
