/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { RequestHandler } from 'msw';

/**
 * Default request handlers for every test. Add shared handlers here as feature APIs are written. Override them in a
 * single test with `server.use(…)`.
 */
export const handlers: RequestHandler[] = [];
