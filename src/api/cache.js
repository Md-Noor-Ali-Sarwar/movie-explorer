import { CACHE_TTL_MS } from "../constants/config.js";

/** Tiny sessionStorage cache with an expiry. Fails quietly if storage is unavailable. */
export function readCache(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { savedAt, value } = JSON.parse(raw);
    if (Date.now() - savedAt > CACHE_TTL_MS) {
      sessionStorage.removeItem(key);
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

export function writeCache(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), value }));
  } catch {
    // Storage full or blocked (private mode): the app still works, just without caching.
  }
}
