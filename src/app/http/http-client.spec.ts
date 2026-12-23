/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { HttpError } from '@/app/errors/http.error';
import { configureHttpClient, httpClient } from '@/app/http/http-client';
import { server } from '@/test/msw/server';

describe('httpClient', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', '/api');
  });

  it('sends requests to VITE_API_URL, with no token when there is none', async () => {
    let authorization: string | null = 'not called';
    server.use(
      http.get('/api/ping', ({ request }) => {
        authorization = request.headers.get('Authorization');
        return HttpResponse.json({ ok: true });
      }),
    );

    const response = await httpClient.get<{ ok: boolean }>('/ping');

    expect(response.data).toEqual({ ok: true });
    expect(authorization).toBeNull();
  });

  it('sends the access token', async () => {
    let authorization: string | null = null;
    server.use(
      http.get('/api/ping', ({ request }) => {
        authorization = request.headers.get('Authorization');
        return HttpResponse.json({ ok: true });
      }),
    );
    configureHttpClient({ getAccessToken: () => 'abc' });

    await httpClient.get('/ping');

    expect(authorization).toBe('Bearer abc');
  });

  it('calls onUnauthorized on a 401 and rejects with the status and the server message', async () => {
    server.use(http.get('/api/orders', () => HttpResponse.json({ message: 'Token expired' }, { status: 401 })));
    const onUnauthorized = vi.fn<() => void>();
    configureHttpClient({ onUnauthorized });

    const request = httpClient.get('/orders');

    await expect(request).rejects.toBeInstanceOf(HttpError);
    await expect(request).rejects.toMatchObject({ status: 401, message: 'Token expired' });
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('rejects other errors without calling onUnauthorized', async () => {
    server.use(http.get('/api/orders', () => new HttpResponse(null, { status: 500 })));
    const onUnauthorized = vi.fn<() => void>();
    configureHttpClient({ onUnauthorized });

    await expect(httpClient.get('/orders')).rejects.toMatchObject({ name: 'HttpError', status: 500 });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
