import type { DeviceAnswers } from './types';

const PROFILE_KEY = 'gnx-anti-cheat-device-profile';
const WATCHLIST_KEY = 'gnx-anti-cheat-watchlist';

export interface SavedDeviceProfile {
  savedAt: string;
  label: string;
  answers: DeviceAnswers;
}

export interface WatchlistEntry {
  gameId: string;
  title: string;
  lastUpdated: string;
  lastBand?: string;
  lastScore?: number | null;
  watchedAt: string;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadDeviceProfile(): SavedDeviceProfile | null {
  return readJson<SavedDeviceProfile | null>(PROFILE_KEY, null);
}

export function saveDeviceProfile(answers: DeviceAnswers, label?: string): SavedDeviceProfile {
  const profile: SavedDeviceProfile = {
    savedAt: new Date().toISOString(),
    label: label || `${answers.deviceProfile} profile`,
    answers,
  };
  writeJson(PROFILE_KEY, profile);
  return profile;
}

export function clearDeviceProfile() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(PROFILE_KEY);
}

export function loadWatchlist(): WatchlistEntry[] {
  return readJson<WatchlistEntry[]>(WATCHLIST_KEY, []);
}

export function upsertWatchlistEntry(entry: Omit<WatchlistEntry, 'watchedAt'> & { watchedAt?: string }): WatchlistEntry[] {
  const list = loadWatchlist().filter((e) => e.gameId !== entry.gameId);
  const next: WatchlistEntry = {
    ...entry,
    watchedAt: entry.watchedAt || new Date().toISOString(),
  };
  list.unshift(next);
  writeJson(WATCHLIST_KEY, list.slice(0, 20));
  return list.slice(0, 20);
}

export function removeWatchlistEntry(gameId: string): WatchlistEntry[] {
  const list = loadWatchlist().filter((e) => e.gameId !== gameId);
  writeJson(WATCHLIST_KEY, list);
  return list;
}

export function isWatched(gameId: string): boolean {
  return loadWatchlist().some((e) => e.gameId === gameId);
}
