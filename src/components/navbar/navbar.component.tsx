/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { FaAngleDoubleLeft, FaAngleDoubleRight } from 'react-icons/fa';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import type { IAuthUser } from '@/store/app/app-data.slice';
import { setSideDrawerClose, setSideDrawerOpen } from '@/store/app/app-data.slice';

const Navbar: React.FC = () => {
  const title: string | undefined = useAppSelector((state) => state.appData.appBar.title);
  const user: IAuthUser | undefined = useAppSelector((state) => state.appData.user);
  const sideDrawerOpenStatus: boolean = useAppSelector((state) => state.appData.sideDrawer.isOpen);
  const dispatch = useAppDispatch();
  const toggleSideDrawer = (): void => {
    dispatch(sideDrawerOpenStatus ? setSideDrawerClose() : setSideDrawerOpen());
  };

  return (
    <nav className="flex items-center justify-between bg-blue-600 px-4 py-3 text-white shadow">
      <button onClick={toggleSideDrawer} className="top-4 mr-8 text-gray-600">
        {sideDrawerOpenStatus ? <FaAngleDoubleLeft /> : <FaAngleDoubleRight />}
      </button>
      {title && <h1 className="text-lg font-semibold">{title}</h1>}
      {
        <div className="right-0 flex items-center gap-2">
          <span>Hi , {user?.name}</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 font-semibold text-white">
            {user && user.name.charAt(0).toUpperCase()}
          </div>
        </div>
      }
    </nav>
  );
};

export { Navbar };
