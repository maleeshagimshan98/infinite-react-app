/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import axios, { type InternalAxiosRequestConfig } from 'axios';
import { HttpError } from '@/app/errors/http.error';

export type HttpClientOptions = {
  /** The access token to send with each request. An empty string or `undefined` sends none. */
  getAccessToken: () => string | undefined;
  /** Runs when a request is answered with 401, before the request rejects. */
  onUnauthorized: () => void;
};

const defaultOptions: HttpClientOptions = {
  getAccessToken: () => undefined,
  onUnauthorized: () => undefined,
};

let options: HttpClientOptions = defaultOptions;

/**
 * Tells the client where the access token comes from and what to do on a 401. `src/main.tsx` calls it once with the
 * store and the router. The client never imports them itself, which would make an import cycle (store → slice →
 * service → client). Called with nothing, it goes back to the defaults: no token, nothing on a 401.
 */
export const configureHttpClient = (newOptions: Partial<HttpClientOptions> = {}): void => {
  options = { ...defaultOptions, ...newOptions };
};

/** The `message` a server error reply carries, if it has one. */
const getReplyMessage = (data: unknown): string | undefined =>
  typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string'
    ? data.message
    : undefined;

/** Turns whatever a failed request threw into an `HttpError`. */
const toHttpError = (error: unknown): HttpError => {
  if (error instanceof HttpError) {
    return error;
  }
  if (axios.isAxiosError(error)) {
    return new HttpError(getReplyMessage(error.response?.data) ?? error.message, error.response?.status, {
      cause: error,
    });
  }
  return new HttpError('The request failed.', undefined, { cause: error });
};

/**
 * The axios instance every request to the app's API goes through. Paths are relative to `VITE_API_URL`
 * (`httpClient.post('/auth/login', …)`). It sends the access token, and rejects with an `HttpError`.
 */
export const httpClient = axios.create();

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  // Read on each request rather than in axios.create, so a spec can stub VITE_API_URL.
  const baseURL = import.meta.env.VITE_API_URL;
  if (config.baseURL === undefined && baseURL !== undefined) {
    config.baseURL = baseURL;
  }

  const accessToken = options.getAccessToken();
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const httpError = toHttpError(error);
    if (httpError.status === 401) {
      options.onUnauthorized();
    }
    return Promise.reject(httpError);
  },
);
