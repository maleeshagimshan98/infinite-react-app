/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { configureHttpClient } from '@/app/http/http-client';
import { stubMatchMedia } from '@/test/match-media';
import { server } from '@/test/msw/server';

// Fail any request that no handler covers. (MSW 3 renamed `onUnhandledRequest` to `onUnhandledFrame`.)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

// jsdom has no matchMedia: every test starts on a small screen. A spec calls stubMatchMedia(true) for a large one.
beforeEach(() => {
  stubMatchMedia(false);
});

afterEach(() => {
  // Testing Library only unmounts automatically when Vitest globals are on. They are off here.
  cleanup();
  server.resetHandlers();
  vi.unstubAllGlobals();
  // A spec that gives the HTTP client a token or a 401 handler doesn't pass them on to the next test.
  configureHttpClient();
});

afterAll(() => server.close());
