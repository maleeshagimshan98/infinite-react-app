/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { describe, expect, it } from 'vitest';
import axios from 'axios';
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw/server';

describe('MSW test server', () => {
  it('answers axios requests with the handler a test adds', async () => {
    server.use(http.get('/api/ping', () => HttpResponse.json({ ok: true })));

    const response = await axios.get<{ ok: boolean }>('/api/ping');

    expect(response.status).toBe(200);
    expect(response.data).toEqual({ ok: true });
  });

  it('resets handlers between tests, so a request no handler covers is rejected', async () => {
    // The /api/ping handler from the test above is gone, and onUnhandledRequest is 'error'.
    await expect(axios.get('/api/ping')).rejects.toThrow();
  });

  it('needs a CORS header on cross-origin responses, because jsdom enforces CORS like a browser', async () => {
    const url = 'https://api.example.test/ping';
    server.use(
      http.get(url, () => HttpResponse.json({ ok: true }, { headers: { 'Access-Control-Allow-Origin': '*' } })),
    );

    const response = await axios.get<{ ok: boolean }>(url);

    expect(response.data).toEqual({ ok: true });
  });
});
