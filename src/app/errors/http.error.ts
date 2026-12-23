/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { InfiniteReactAppError } from '@/app/errors/infinite-react-app.error';

/**
 * A request that failed: the server answered with an error status, or it didn't answer at all. The HTTP client
 * (`@/app/http/http-client`) and the feature services throw it.
 */
export class HttpError extends InfiniteReactAppError {
  /** The HTTP status, or the `code` of an error reply sent with status 200. Not set when no reply arrived. */
  readonly status: number | undefined;

  constructor(message: string, status?: number, options?: ErrorOptions) {
    super(message, options);
    this.name = 'HttpError';
    this.status = status;
  }
}
