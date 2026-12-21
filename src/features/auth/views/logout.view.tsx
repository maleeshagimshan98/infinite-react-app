/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import { Page } from '@/components/_app/page/page.component';

const LogoutView: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const logoutUser = async (): Promise<void> => {
      const token = localStorage.getItem('token');

      //   if (!token) {
      //     localStorage.removeItem("customerId");
      //     navigate("/login");
      //     return;
      //   }

      try {
        const logoutresponse = await axios.get('http://localhost:3000/api/v1/auth/logout', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (logoutresponse.status === 204) {
          localStorage.removeItem('token');
          localStorage.removeItem('customerId');
          localStorage.clear();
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
  }, [navigate]);

  return (
    <Page>
      <ToastContainer />
      logout is loading
    </Page>
  );
};

export { LogoutView };
