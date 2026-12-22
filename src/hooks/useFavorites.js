import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "movie-explorer:favorites";

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Saved movies, persisted in localStorage. */
export default function useFavorites() {
  const [ids, setIds] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Storage unavailable: favourites just last for this session.
    }
  }, [ids]);

  const toggleFavorite = useCallback((id) => {
    setIds((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  }, []);

  const favoriteIds = useMemo(() => new Set(ids), [ids]);

  return { favoriteIds, toggleFavorite };
}
