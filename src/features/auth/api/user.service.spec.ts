/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { userService } from '@/features/auth/api/user.service';
import { server } from '@/test/msw/server';

const credentials = { email: 'ada@example.com', password: 'secret' };

describe('userService.login', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', '/api');
  });

  it('posts the credentials and returns the id and the token', async () => {
    let body: unknown;
    server.use(
      http.post('/api/auth/login', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ status: 'ok', code: 201, data: [{ id: '7', token: 'abc' }] });
      }),
    );

    await expect(userService.login(credentials)).resolves.toEqual({ id: '7', token: 'abc' });
    expect(body).toEqual(credentials);
  });

  it('throws an HttpError with the code of an error reply sent with status 200', async () => {
    server.use(http.post('/api/auth/login', () => HttpResponse.json({ status: 'error', code: 401 })));

    await expect(userService.login(credentials)).rejects.toMatchObject({ name: 'HttpError', status: 401 });
  });

  it('throws an HttpError with the status of an error response', async () => {
    server.use(http.post('/api/auth/login', () => new HttpResponse(null, { status: 401 })));

    await expect(userService.login(credentials)).rejects.toMatchObject({ name: 'HttpError', status: 401 });
  });
});
