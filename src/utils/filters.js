export const DEFAULT_FILTERS = {
  query: "",
  genres: [], // a movie must match every selected genre
  decade: null, // e.g. 1990, or null for all
  minRating: 0,
  favoritesOnly: false,
  sort: "rating-desc",
};

const EMPTY_SET = new Set();

export const decadeOf = (year) => (year ? Math.floor(year / 10) * 10 : null);

const byTitle = (a, b) => a.title.localeCompare(b.title);

const SORTERS = {
  "rating-desc": (a, b) => b.rating - a.rating || byTitle(a, b),
  "rating-asc": (a, b) => a.rating - b.rating || byTitle(a, b),
  "year-desc": (a, b) => (b.year || 0) - (a.year || 0) || byTitle(a, b),
  "year-asc": (a, b) => (a.year || 0) - (b.year || 0) || byTitle(a, b),
  "title-asc": byTitle,
};

/**
 * Applies title search + genre + decade + rating + saved filters.
 * `skipGenres` is used to work out live genre counts (see countGenres).
 */
export function filterMovies(movies, filters, favoriteIds = EMPTY_SET, { skipGenres = false } = {}) {
  const query = filters.query.trim().toLowerCase();

  return movies.filter((movie) => {
    if (query && !movie.title.toLowerCase().includes(query)) return false;
    if (!skipGenres && !hasAllGenres(movie, filters.genres)) return false;
    if (filters.decade !== null && decadeOf(movie.year) !== filters.decade) return false;
    if (movie.rating < filters.minRating) return false;
    if (filters.favoritesOnly && !favoriteIds.has(movie.id)) return false;
    return true;
  });
}

export function sortMovies(movies, sortKey) {
  const sorter = SORTERS[sortKey] ?? SORTERS["rating-desc"];
  return [...movies].sort(sorter);
}

export function applyFilters(movies, filters, favoriteIds = EMPTY_SET) {
  return sortMovies(filterMovies(movies, filters, favoriteIds), filters.sort);
}

function hasAllGenres(movie, genres) {
  return genres.every((genre) => movie.genres.includes(genre));
}

/**
 * Live counts for the genre chips: "if I also picked this genre, how many
 * movies would be left?" Every other active filter is taken into account.
 */
export function countGenres(movies, filters, favoriteIds = EMPTY_SET) {
  const pool = filterMovies(movies, filters, favoriteIds, { skipGenres: true }).filter((movie) =>
    hasAllGenres(movie, filters.genres)
  );
  const counts = new Map();
  for (const movie of pool) {
    for (const genre of movie.genres) counts.set(genre, (counts.get(genre) || 0) + 1);
  }
  return counts;
}

export function getAllGenres(movies) {
  return [...new Set(movies.flatMap((movie) => movie.genres))].sort();
}

export function getDecades(movies) {
  const decades = new Set(movies.map((movie) => decadeOf(movie.year)).filter(Boolean));
  return [...decades].sort((a, b) => b - a);
}

/** Number of filter categories in use (used for the mobile "Filters (n)" badge). */
export function countActiveFilters(filters) {
  return (
    (filters.genres.length > 0) +
    (filters.decade !== null) +
    (filters.minRating > 0) +
    filters.favoritesOnly
  );
}
