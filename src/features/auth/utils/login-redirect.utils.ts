/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

/**
 * The page to open after logging in: the `from` path that the 401 redirect saved in the location state, when it's a
 * page of this app outside `/auth`. Otherwise the home page.
 */
export const getRedirectPath = (locationState: unknown): string => {
  if (typeof locationState === 'object' && locationState !== null && 'from' in locationState) {
    const { from } = locationState;
    if (typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') && !from.startsWith('/auth')) {
      return from;
    }
  }
  return '/';
};
