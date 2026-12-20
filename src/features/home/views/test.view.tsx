/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { DefaultLayout } from '@/layouts/default.layout';
import { Page } from '@/components/_app/page/page.component';

const TestView: React.FC = () => {
  return (
    <DefaultLayout>
      <Page appBarTitle="'test-home app bar'" isDataLoading={false} analyticsData="analyticsData">
        Test
      </Page>
    </DefaultLayout>
  );
};

export { TestView };
