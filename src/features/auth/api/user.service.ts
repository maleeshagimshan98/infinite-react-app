/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { HttpError } from '@/app/errors/http.error';
import { httpClient } from '@/app/http/http-client';
import type { LoginFormCredentials } from '@/features/auth/types/login-credentials.model';
import type { ILoginReply, ILoginResult } from '@/features/auth/types/login-result.model';

export const userService = {
  /**
   * Logs the user in. Throws an `HttpError` when the server refuses, whether it answers with an error status or with
   * an error reply (`status: 'error'`) and status 200.
   */
  async login({ email, password }: LoginFormCredentials): Promise<ILoginResult> {
    const { data: reply } = await httpClient.post<ILoginReply>('/auth/login', { email, password });
    const result = reply.data?.[0];

    if (reply.status !== 'ok' || result === undefined) {
      throw new HttpError(reply.message ?? 'The login was refused.', reply.code);
    }
    return result;
  },
};
