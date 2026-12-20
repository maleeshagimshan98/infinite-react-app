/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { Link } from 'react-router-dom';
import { setSideDrawerClose } from '@/store/app/app-data.slice';
import { useAppDispatch } from '@/hooks/useAppDispatch';

export interface MenuItem {
  label: string;
  icon: React.ReactNode;
  path: string;
}

export type SideMenuItemProps = {
  item: MenuItem;
  children?: React.ReactNode;
  isActive?: boolean;
  setActiveItem?: (path: string) => void;
};

const SideMenuItem: React.FC<SideMenuItemProps> = ({ item, children, isActive, setActiveItem }) => {
  const dispatch = useAppDispatch();
  return (
    <li
      onClick={() => {
        if (setActiveItem) {
          setActiveItem(item.path);
        }
        if (!children) {
          dispatch(setSideDrawerClose());
        }
      }}
    >
      <Link
        to={item.path}
        className={`flex w-full items-center gap-3 rounded px-3 py-2 transition-colors ${
          isActive ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-blue-100'
        }`}
      >
        {/* use children, fallback should be the below html */}
        <span>{item.icon}</span>
        {<span>{item.label}</span>}
      </Link>
    </li>
  );
};

export { SideMenuItem };
