/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

/** What a successful login gives back: the user's id and an access token. No name yet. */
export interface ILoginResult {
  id: string;
  token: string;
}

/**
 * The reply `POST /auth/login` sends. `status` is `'ok'` on success. A refusal can come with HTTP status 200, with
 * `status: 'error'` and the real status in `code`.
 */
export interface ILoginReply {
  status: string;
  code: number;
  message?: string | undefined;
  data?: ILoginResult[] | undefined;
}
