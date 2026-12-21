/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useState } from 'react';
import { FaHome, FaUser, FaSignOutAlt, FaTimes } from 'react-icons/fa';
import { SideMenuItem } from '@/components/side-menu/side-menu-item.component';
import type { MenuItem } from '@/components/side-menu/side-menu-item.component';
import { SideDrawer } from '@/components/_app/side-drawer/side-drawer.component';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import type { IAuthUser } from '@/store/app/app-data.slice';
import { setSideDrawerClose } from '@/store/app/app-data.slice';

const SideMenu: React.FC = () => {
  const appName = import.meta.env.VITE_APP_NAME;
  const [activeItem, setActiveItem] = useState<string>('');
  const user: IAuthUser | undefined = useAppSelector((state) => state.appData.user);
  const dispatch = useAppDispatch();

  const handleClose = (): void => {
    dispatch(setSideDrawerClose());
  };

  const menuItems: MenuItem[] = [
    { label: 'Home', icon: <FaHome />, path: '/' },
    { label: 'Test', icon: <FaUser />, path: '/test' },
  ];

  // Add login or logout button
  if (user) {
    menuItems.push({ label: 'Logout', icon: <FaSignOutAlt />, path: '/auth/logout' });
  } else {
    menuItems.push({ label: 'Login', icon: <FaUser />, path: '/auth/login' });
  }

  return (
    <SideDrawer>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{appName}</h2>
        <button type="button" aria-label="Close side menu" onClick={handleClose} className="p-2">
          <FaTimes />
        </button>
      </div>

      <ul className="mt-10 space-y-2">
        {menuItems.map((menuItem) => (
          <SideMenuItem
            key={menuItem.label}
            item={menuItem}
            isActive={activeItem === menuItem.path}
            setActiveItem={setActiveItem}
          />
        ))}
      </ul>
    </SideDrawer>
  );
};

export { SideMenu };
