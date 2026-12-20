/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { useState } from 'react';
import { FaHome, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { SideMenuItem } from '@/components/side-menu/side-menu-item.component';
import type { MenuItem } from '@/components/side-menu/side-menu-item.component';
import { SideDrawer } from '@/components/_app/side-drawer/side-drawer.component';
import { useAppSelector } from '@/hooks/useAppSelector';
import type { IAuthUser } from '@/store/app/app-data.slice';

const SideMenu: React.FC = () => {
  const appName = import.meta.env.VITE_APP_NAME;
  const [activeItem, setActiveItem] = useState<string>('');
  const user: IAuthUser | undefined = useAppSelector((state) => state.appData.user);
  const isOpen = useAppSelector((state) => state.appData.sideDrawer.isOpen);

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
    isOpen && (
      <SideDrawer>
        <>
          <h2 className={`mb-6 text-2xl font-bold`}>{appName}</h2>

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
        </>
      </SideDrawer>
    )
  );
};

export { SideMenu };
