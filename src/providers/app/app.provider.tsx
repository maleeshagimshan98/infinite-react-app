/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/store/store';

type AppProviderProps = {
  children: ReactNode;
};

/**
 * Wraps every application-wide provider. Add new global providers here.
 */
const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  return <Provider store={store}>{children}</Provider>;
};

export { AppProvider };
