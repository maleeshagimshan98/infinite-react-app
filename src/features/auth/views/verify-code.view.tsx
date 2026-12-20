/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useState } from 'react';
import { Page } from '@/components/_app/page/page.component';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/button/button.component';
import { ArrowLeft } from 'lucide-react';

const VerifyCodeView: React.FC = () => {
  const [verifycode, setverifycode] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  const handleverifycode = (): void => {
    // after checking the sended code vs enterd code it should navigate to reset password page
    navigate('/auth/resetPw', { state: { email } });
  };

  return (
    <Page isDataLoading={false}>
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-start">
            <button onClick={() => navigate(-1)} className="mb-4 flex items-center text-black hover:text-blue-600">
              <ArrowLeft className="mr-2" />
            </button>
            <h2 className="mb-6 text-center text-4xl font-semibold" style={{ fontFamily: 'Segoe UI' }}>
              Verification
            </h2>
          </div>
          <h4 className="mb-6 text-center text-sm" style={{ fontFamily: 'Segoe UI' }}>
            To reset your password, we need to verify your identity. <br />
            please enter code we've sent to the verified email address of your organization {email}
          </h4>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleverifycode();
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

            <Button label="Verify" type="submit" />
          </form>
        </div>
      </div>
    </Page>
  );
};

export { VerifyCodeView };
