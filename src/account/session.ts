import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { api, ApiError, Birth, User } from './api';

type Session = { token: string; user: User };

/** The token is kept in the phone's secure storage; the user is cached so the reading opens offline. */
const TOKEN_KEY = 'session.token';
const USER_KEY = 'session.user.v1';

let current: Session | null = null;
const listeners = new Set<() => void>();

function set(next: Session | null) {
  current = next;
  listeners.forEach((l) => l());
}

async function signIn(session: Session) {
  await SecureStore.setItemAsync(TOKEN_KEY, session.token);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(session.user));
  set(session);
}

async function clear() {
  set(null);
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await AsyncStorage.removeItem(USER_KEY);
}

async function updateUser(token: string, user: User) {
  // Ignore replies that arrive after signing out or switching accounts.
  if (current?.token !== token) return;
  set({ token, user });
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Runs a signed-in request, and signs out when the server no longer accepts the token. */
async function withToken<T>(run: (token: string) => Promise<T>): Promise<T> {
  if (!current) throw new ApiError('signedOut');
  const { token } = current;
  try {
    return await run(token);
  } catch (e) {
    if (e instanceof ApiError && e.code === 'signedOut' && current?.token === token) await clear();
    throw e;
  }
}

const refresh = () => withToken(async (token) => updateUser(token, await api.me(token)));

/** Restores the saved session. Call once, before showing any screen. */
export async function restoreSession() {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) return;
  const cached = await AsyncStorage.getItem(USER_KEY);
  if (cached) {
    set({ token, user: JSON.parse(cached) as User });
    refresh().catch(() => {}); // Offline is fine: the cached copy is on screen.
  } else {
    set({ token, user: await api.me(token) });
  }
}

export const register = async (username: string, password: string) => signIn(await api.register(username, password));
export const login = async (username: string, password: string) => signIn(await api.login(username, password));

export async function logout() {
  const token = current?.token;
  await clear();
  if (token) api.logout(token).catch(() => {}); // The phone is signed out even when offline.
}

export const saveBirth = (birth: Birth) =>
  withToken(async (token) => updateUser(token, await api.saveBirth(token, birth)));

export const deleteAccount = (password: string) =>
  withToken(async (token) => {
    await api.deleteAccount(token, password);
    await clear();
  });

/** The signed-in user, or null. */
export function useUser(): User | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current?.user ?? null,
  );
}
