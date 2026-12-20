/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { DefaultLayout } from '@/layouts/default.layout';
import { Page } from '@/components/_app/page/page.component';

const HomeView: React.FC = () => {
  return (
    <DefaultLayout>
      <Page appBarTitle="'test-home app bar'" isDataLoading={false} analyticsData="analyticsData">
        Home
      </Page>
    </DefaultLayout>
  );
};

export { HomeView };
