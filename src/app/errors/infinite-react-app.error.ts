/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

/**
 * The base class of every error the app throws on purpose. Catch it to tell the app's own errors from anything else
 * (a bug, a library error). Extend it for a more specific error, as `HttpError` does.
 */
export class InfiniteReactAppError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'InfiniteReactAppError';
  }
}
