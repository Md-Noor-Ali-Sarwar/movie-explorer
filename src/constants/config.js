// Read from .env (see .env.example). Vite only exposes variables prefixed with VITE_.
export const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || "";

// When a key is present the app loads live data from TMDB; otherwise it uses src/data/movies.js.
export const USE_TMDB = Boolean(TMDB_API_KEY);

// 5 pages x 20 results = 100 top-rated movies fetched in parallel.
export const TMDB_PAGES = 5;

// How many cards render at once. "Show more" reveals the next batch.
export const PAGE_SIZE = 24;

// How long fetched data stays in sessionStorage before it is re-fetched.
export const CACHE_TTL_MS = 30 * 60 * 1000;

export const SORT_OPTIONS = [
  { value: "rating-desc", label: "Rating, high to low" },
  { value: "rating-asc", label: "Rating, low to high" },
  { value: "year-desc", label: "Newest first" },
  { value: "year-asc", label: "Oldest first" },
  { value: "title-asc", label: "Title, A to Z" },
];

export const RATING_OPTIONS = [
  { value: 0, label: "Any" },
  { value: 6, label: "6+" },
  { value: 7, label: "7+" },
  { value: 8, label: "8+" },
];
