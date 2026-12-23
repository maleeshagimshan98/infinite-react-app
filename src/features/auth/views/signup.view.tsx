/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useState } from 'react';
import { Page } from '@/components/_app/page/page.component';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/button/button.component';
import { toast, ToastContainer } from 'react-toastify';
import axios from 'axios';

const SignupView: React.FC = () => {
  const [name, setname] = useState('');
  const [email, setemail] = useState('');
  const [address, setAddress] = useState({
    st_line_1: '',
    st_line_2: '',
    city: '',
    state: '',
    country: '',
    zipcode: '',
    is_billing_address: false,
  });
  const [phone, setphone] = useState('');
  const [password, setPassword] = useState('');
  const [verifyPassword, setVerifyPassword] = useState('');
  const [profile_img, setProfilePhoto] = useState<File | null>(null);

  const navigate = useNavigate();

  const isValidLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>/]/.test(password);
  const isMatch = password === verifyPassword;
  const phonereg = /^\d{10}$/.test(phone);

  const isFormValid = isValidLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar && isMatch;

  const handlesignup = async (): Promise<void> => {
    if (
      !name ||
      !email ||
      !phone ||
      !isFormValid ||
      !phonereg ||
      !address.st_line_1 ||
      !address.city ||
      !address.state ||
      !address.country ||
      !address.zipcode
    ) {
      toast.error('Please fill up all required fields.');
      return;
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, {
        profile: {
          name,
          email,
          address,
          phone,
          profile_img: profile_img,
        },
        password,
      });

      if (response.status === 201) {
        toast.success('User registered successfully!');
        setTimeout(() => navigate('/auth/login'), 3000);
      } else if (response.status === 401) {
        toast.success('Registration failed / Unauthorized');
        setTimeout(() => navigate('/auth/login'), 3000);
      }
    } catch {
      toast.error('An unexpected error occurred.');
    }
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

            <h2 className="mb-6 justify-center text-center text-4xl font-semibold" style={{ fontFamily: 'Segoe UI' }}>
              Signup
            </h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handlesignup();
            }}
          >
            <div className="mb-4">
              <label className="mb-1 block text-gray-700">
                Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                placeholder="kasun"
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={name}
                onChange={(e) => setname(e.target.value)}
              />

              <label className="mt-4 mb-1 block text-gray-700">
                Email <span className="text-red-600">*</span>
              </label>
              <input
                type="email"
                placeholder="someone@gmail.com"
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={email}
                onChange={(e) => setemail(e.target.value)}
              />
              <div className="mt-2 w-full max-w-md rounded-lg bg-white px-2 shadow-sm">
                <label className="mt-4 mb-1 block text-gray-700">
                  Address <span className="text-red-600">*</span>
                </label>
                <label className="mt-4 mb-1 block text-gray-700">Street 1</label>
                <input
                  type="text"
                  placeholder="No 34/1"
                  className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={address.st_line_1}
                  onChange={(e) => setAddress({ ...address, st_line_1: e.target.value })}
                />

                <label className="mt-4 mb-1 block text-gray-700">Street 2</label>
                <input
                  type="text"
                  placeholder="1st Street"
                  className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={address.st_line_2}
                  onChange={(e) => setAddress({ ...address, st_line_2: e.target.value })}
                />

                <label className="mt-4 mb-1 block text-gray-700">City</label>
                <input
                  type="text"
                  placeholder="Kiribathgoda"
                  className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                />

                <label className="mt-4 mb-1 block text-gray-700">State</label>
                <input
                  type="text"
                  placeholder="Colombo"
                  className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                />

                <label className="mt-4 mb-1 block text-gray-700">Country</label>
                <input
                  type="text"
                  placeholder="Sri Lanka"
                  className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={address.country}
                  onChange={(e) => setAddress({ ...address, country: e.target.value })}
                />

                <label className="mt-4 mb-1 block text-gray-700">Postal Code</label>
                <input
                  type="text"
                  placeholder="11010"
                  className="mb-2 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={address.zipcode}
                  onChange={(e) => setAddress({ ...address, zipcode: e.target.value })}
                />

                <div className="mt-2 flex items-center">
                  <input
                    type="checkbox"
                    id="billingAddress"
                    checked={address.is_billing_address}
                    onChange={(e) => setAddress({ ...address, is_billing_address: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="billingAddress" className="text-gray-700">
                    Set this Address as Billing Address
                  </label>
                </div>
              </div>
              <label className="mt-4 mb-1 block text-gray-700">
                Phone <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                placeholder="07--------"
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={phone}
                onChange={(e) => setphone(e.target.value)}
              />
              <label className="mt-4 mb-1 block text-gray-700">Profile Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProfilePhoto(e.target.files?.[0] || null)}
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />

              <label className="mt-4 mb-1 block text-gray-700">
                Password <span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                placeholder="********"
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <label className="mt-4 mb-1 block text-gray-700">
                Re-enter Password <span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                placeholder="********"
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={verifyPassword}
                onChange={(e) => setVerifyPassword(e.target.value)}
              />
            </div>

            <Button label="Signup" type="submit" />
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

export { SignupView };
