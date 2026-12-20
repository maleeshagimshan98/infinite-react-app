/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { defineConfig, devices } from '@playwright/test';

const BASE_URL = 'http://localhost:5173';

/**
 * End-to-end tests in e2e/. Unit and component specs in src/ run under Vitest instead.
 * See Docs/guides/testing/README.md.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // Fail on CI if a test.only was left in the code.
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // One worker on CI; Playwright picks the number locally. (Set conditionally for exactOptionalPropertyTypes.)
  ...(process.env.CI ? { workers: 1 } : {}),
  reporter: 'html',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // Starts the Vite dev server, or reuses one that is already running locally.
  webServer: {
    command: 'npm run dev',
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
  },
});
