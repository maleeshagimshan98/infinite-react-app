/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { Page } from '@/components/_app/page/page.component';

const HomeView: React.FC = () => {
  return (
    <Page appBarTitle="'test-home app bar'" isDataLoading={false} analyticsData="analyticsData">
      Home
    </Page>
  );
};

export { HomeView };
