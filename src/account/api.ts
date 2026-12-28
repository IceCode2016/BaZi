import Constants from 'expo-constants';
import type { City } from '../data/cities';
import type { BirthInput } from '../engine/bazi';

/** Birth info saved to the account. The server checks this shape in server/src/birth.ts. */
export interface Birth {
  city: City;
  input: BirthInput;
}

export interface User {
  username: string;
  birth: Birth | null;
}

export type ErrorCode =
  | 'network' | 'invalid' | 'username' | 'password' | 'usernameTaken' | 'wrongLogin'
  | 'wrongPassword' | 'tooMany' | 'signedOut' | 'server';

export class ApiError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
  }
}

/**
 * Published builds use EXPO_PUBLIC_API_URL. In development the server runs on
 * the same computer as `npx expo start`, so its address comes from there.
 */
const devHost = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${devHost}:3000`;
const TIMEOUT_MS = 15_000;

async function call<T>(method: string, path: string, { body, token }: { body?: unknown; token?: string } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  let status: number;
  let text: string;
  try {
    const res = await fetch(BASE_URL + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: abort.signal });
    status = res.status;
    text = await res.text();
  } catch {
    throw new ApiError('network');
  } finally {
    clearTimeout(timer);
  }
  let data: any;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    // Not our server's reply, for example a proxy error page.
    throw new ApiError('server');
  }
  if (status >= 400) throw new ApiError(data?.error ?? 'server');
  return data as T;
}

type SignedIn = { token: string; user: User };

export const api = {
  register: (username: string, password: string) => call<SignedIn>('POST', '/register', { body: { username, password } }),
  login: (username: string, password: string) => call<SignedIn>('POST', '/login', { body: { username, password } }),
  logout: (token: string) => call<void>('POST', '/logout', { token }),
  me: (token: string) => call<User>('GET', '/me', { token }),
  saveBirth: (token: string, birth: Birth) => call<User>('PUT', '/me/birth', { token, body: birth }),
  deleteAccount: (token: string, password: string) => call<void>('POST', '/me/delete', { token, body: { password } }),
};
