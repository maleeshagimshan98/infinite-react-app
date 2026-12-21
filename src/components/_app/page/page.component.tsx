/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { ReactNode } from 'react';
import type React from 'react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { setAppBarTitle } from '@/store/app/app-data.slice';

type PageProps = {
  appBarTitle?: string;
  isDataLoading?: boolean;
  scrollable?: boolean;
  analyticsData?: unknown;
  children?: ReactNode;
};

const PreLoader = (PreLoader: ReactNode, isDataLoading: boolean = false): ReactNode | undefined => {
  return isDataLoading ?? PreLoader;
};

const Page: React.FC<PageProps> = ({ appBarTitle = '', isDataLoading = false, children }: PageProps) => {
  const dispatch = useAppDispatch();
  // An empty title leaves the current one, so a child Page without a title doesn't clear its parent's.
  if (appBarTitle !== '') {
    dispatch(setAppBarTitle(appBarTitle));
  }
  return (
    <div>
      {children}
      {/* TODO - DO no pass children into PreLoader */}
      {PreLoader(children, isDataLoading)}
    </div>
  );
};

export { Page };
