/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { cleanup } from '@testing-library/react';
import { server } from '@/test/msw/server';

// Fail any request that no handler covers. (MSW 3 renamed `onUnhandledRequest` to `onUnhandledFrame`.)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  // Testing Library only unmounts automatically when Vitest globals are on. They are off here.
  cleanup();
  server.resetHandlers();
});

afterAll(() => server.close());
