/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import { Page } from '@/components/_app/page/page.component';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { logOutUser } from '@/store/user/user.slice';

const LogoutView: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const accessToken: string = useAppSelector((state) => state.user.accessToken);

  useEffect(() => {
    // No token: nobody is logged in, or logOutUser has just cleared it. Don't send a second request.
    if (!accessToken) {
      return;
    }

    const logoutUser = async (): Promise<void> => {
      try {
        const logoutresponse = await axios.get(`${import.meta.env.VITE_API_URL}/auth/logout`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (logoutresponse.status === 204) {
          dispatch(logOutUser());
          toast.success('Logout sucessfull');

          setTimeout(() => {
            navigate('/auth/login');
          }, 3000);
        }
      } catch {
        toast.error('Logout failed. Please try again.');
      }
    };

    logoutUser();
  }, [accessToken, dispatch, navigate]);

  return (
    <Page>
      <ToastContainer />
      logout is loading
    </Page>
  );
};

export { LogoutView };
