/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

export interface ILoginCredentials {
  user_type: string;
  email: string;
  password: string;
  remember_me: boolean;
}

/** What the login form sends: the email and the password only. */
export type LoginFormCredentials = Pick<ILoginCredentials, 'email' | 'password'>;
