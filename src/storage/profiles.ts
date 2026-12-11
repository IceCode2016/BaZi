import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import type { BirthInput } from '../engine/bazi';
import type { City } from '../data/cities';

/** A saved person. Only the birth data is stored; the chart is recomputed on open. */
export interface Profile {
  id: string;
  name: string;
  city: City;
  input: BirthInput;
  createdAt: number;
}

const KEY = 'profiles.v1';
let cache: Profile[] | null = null;
const listeners = new Set<(p: Profile[]) => void>();

async function load(): Promise<Profile[]> {
  if (cache) return cache;
  const raw = await AsyncStorage.getItem(KEY);
  cache = raw ? (JSON.parse(raw) as Profile[]) : [];
  return cache;
}

async function save(next: Profile[]) {
  cache = next;
  listeners.forEach((l) => l(next));
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}

export async function addProfile(p: Omit<Profile, 'id' | 'createdAt'>): Promise<Profile> {
  const profile: Profile = { ...p, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, createdAt: Date.now() };
  await save([profile, ...(await load())]);
  return profile;
}

export async function deleteProfile(id: string) {
  await save((await load()).filter((p) => p.id !== id));
}

/** All saved profiles; re-renders when they change. Null while loading. */
export function useProfiles(): Profile[] | null {
  const [profiles, setProfiles] = useState<Profile[] | null>(cache);
  useEffect(() => {
    listeners.add(setProfiles);
    load().then(setProfiles);
    return () => {
      listeners.delete(setProfiles);
    };
  }, []);
  return profiles;
}

export function useProfile(id: string | undefined): Profile | null | undefined {
  const profiles = useProfiles();
  if (profiles === null) return undefined;
  return profiles.find((p) => p.id === id) ?? null;
}
