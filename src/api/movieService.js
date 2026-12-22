import { USE_TMDB } from "../constants/config.js";
import { movies as sampleMovies } from "../data/movies.js";
import { readCache, writeCache } from "./cache.js";
import { fetchDetails, fetchTopRated } from "./tmdb.js";

const LIST_CACHE_KEY = "movie-explorer:list:v1";

let listPromise = null; // one shared request, so React StrictMode / re-mounts never fetch twice
const detailsCache = new Map(); // id -> movie with details merged in

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function loadList() {
  if (!USE_TMDB) {
    await wait(300); // brief pause so the loading skeleton is visible in sample mode
    return sampleMovies;
  }

  const cached = readCache(LIST_CACHE_KEY);
  if (cached) return cached;

  const list = await fetchTopRated();
  writeCache(LIST_CACHE_KEY, list);
  return list;
}

/** Returns every movie. The result is memoised for the life of the page. */
export function getMovies() {
  if (!listPromise) {
    listPromise = loadList().catch((error) => {
      listPromise = null; // allow "Try again" to retry
      throw error;
    });
  }
  return listPromise;
}

/** Returns the movie with runtime, director, tagline and cast merged in (TMDB mode). */
export async function getMovieDetails(movie, { signal } = {}) {
  if (!USE_TMDB) return movie;
  if (detailsCache.has(movie.id)) return detailsCache.get(movie.id);

  const extra = await fetchDetails(movie.id, signal);
  const merged = { ...movie, ...extra };
  detailsCache.set(movie.id, merged);
  return merged;
}
