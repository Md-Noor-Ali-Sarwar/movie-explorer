import { useCallback, useMemo, useState } from "react";
import {
  DEFAULT_FILTERS,
  applyFilters,
  countActiveFilters,
  countGenres,
  getAllGenres,
  getDecades,
} from "../utils/filters.js";
import useDebounce from "./useDebounce.js";

const NO_FAVORITES = new Set();

/**
 * Owns all filter state and derives everything the UI needs from it.
 * Heavy work is memoised so typing or toggling one control only recomputes what changed.
 */
export default function useMovieFilters(movies, favoriteIds) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // The input updates instantly; filtering waits until typing pauses.
  const debouncedQuery = useDebounce(filters.query, 250);
  const effective = useMemo(() => ({ ...filters, query: debouncedQuery }), [filters, debouncedQuery]);

  // Only depend on favourites while "saved only" is on, so saving a movie doesn't
  // recompute results (and reset pagination) for everyone else.
  const favoritesForFilter = effective.favoritesOnly ? favoriteIds : NO_FAVORITES;

  const results = useMemo(
    () => applyFilters(movies, effective, favoritesForFilter),
    [movies, effective, favoritesForFilter]
  );

  const allGenres = useMemo(() => getAllGenres(movies), [movies]);
  const decades = useMemo(() => getDecades(movies), [movies]);

  const genres = useMemo(() => {
    const counts = countGenres(movies, effective, favoritesForFilter);
    return allGenres.map((name) => ({ name, count: counts.get(name) || 0 }));
  }, [movies, effective, favoritesForFilter, allGenres]);

  const setFilter = useCallback((key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  }, []);

  const toggleGenre = useCallback((genre) => {
    setFilters((current) => ({
      ...current,
      genres: current.genres.includes(genre)
        ? current.genres.filter((g) => g !== genre)
        : [...current.genres, genre],
    }));
  }, []);

  const reset = useCallback(() => {
    setFilters((current) => ({ ...DEFAULT_FILTERS, sort: current.sort }));
  }, []);

  return {
    filters,
    results,
    genres,
    decades,
    activeCount: countActiveFilters(filters),
    isFiltering: countActiveFilters(filters) > 0 || filters.query.trim() !== "",
    setFilter,
    toggleGenre,
    reset,
  };
}
