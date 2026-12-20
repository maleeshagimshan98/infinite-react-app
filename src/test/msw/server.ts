/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { setupServer } from 'msw/node';
import { handlers } from '@/test/msw/handlers';

/** Intercepts HTTP requests made in tests. Started and reset in `src/test/setup.ts`. */
export const server = setupServer(...handlers);
