import { useEffect, useState } from "react";
import { getPoster, peekPoster } from "../api/wikipediaPosters.js";
import { USE_TMDB } from "../constants/config.js";

/**
 * Sample-data movies have no poster URL. This finds one on demand (only for cards that are
 * actually rendered). Returns null until one is found, or if none exists.
 */
export default function useFallbackPoster(movie) {
  const enabled = !USE_TMDB && !movie.poster;
  const [url, setUrl] = useState(() => (enabled ? peekPoster(movie.id) ?? null : null));

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    getPoster(movie)
      .then((found) => active && setUrl(found))
      .catch(() => {}); // offline or blocked: keep the generated poster
    return () => {
      active = false;
    };
  }, [movie, enabled]);

  return url;
}
