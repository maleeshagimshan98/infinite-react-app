/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { isRouteErrorResponse } from 'react-router-dom';
import { InfiniteReactAppError } from '@/app/errors/infinite-react-app.error';

/**
 * What a route's error boundary tells the user: the status of an error response (a URL no route matches is a 404),
 * the message of the app's own errors, and a general sentence for anything else, whose message may not be meant for
 * users.
 */
export const getRouteErrorMessage = (error: unknown): string => {
  if (isRouteErrorResponse(error)) {
    return `${error.status} ${error.statusText}`.trim();
  }
  if (error instanceof InfiniteReactAppError) {
    return error.message;
  }
  return 'Something went wrong while showing this page.';
};
