/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { vi } from 'vitest';

/**
 * jsdom has no `window.matchMedia`, which `useMediaQuery` needs. This stub makes every media query report `matches`,
 * so a spec picks the screen size the code sees. `setup.ts` stubs a small screen (`false`) before each test; call
 * `stubMatchMedia(true)` for a large one.
 */
export const stubMatchMedia = (matches: boolean): void => {
  vi.stubGlobal('matchMedia', (query: string): MediaQueryList => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  }));
};
