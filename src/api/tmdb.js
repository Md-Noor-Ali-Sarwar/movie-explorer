import { TMDB_API_KEY, TMDB_PAGES } from "../constants/config.js";

const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

async function request(path, params = {}, signal) {
  const url = new URL(API_BASE + path);
  url.searchParams.set("api_key", TMDB_API_KEY);
  url.searchParams.set("language", "en-US");
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);

  const response = await fetch(url, { signal });
  if (!response.ok) {
    const hint = response.status === 401 ? " Check VITE_TMDB_API_KEY in your .env file." : "";
    throw new Error(`TMDB request failed (${response.status}).${hint}`);
  }
  return response.json();
}

function normalize(raw, genreNames) {
  return {
    id: raw.id,
    title: raw.title,
    year: raw.release_date ? Number(raw.release_date.slice(0, 4)) : null,
    rating: Math.round(raw.vote_average * 10) / 10,
    votes: raw.vote_count,
    genres: (raw.genre_ids || []).map((id) => genreNames[id]).filter(Boolean),
    overview: raw.overview || "No description available.",
    poster: raw.poster_path ? `${IMAGE_BASE}/w342${raw.poster_path}` : null,
    posterLarge: raw.poster_path ? `${IMAGE_BASE}/w500${raw.poster_path}` : null,
    backdrop: raw.backdrop_path ? `${IMAGE_BASE}/w780${raw.backdrop_path}` : null,
    runtime: null, // filled in by fetchDetails when a movie is opened
    director: null,
    tagline: null,
    cast: [],
  };
}

/**
 * Loads the top-rated list. The genre table and every page of results are
 * requested in parallel, so total wait time is roughly one round trip.
 */
export async function fetchTopRated(pages = TMDB_PAGES) {
  const [genreResponse, ...pageResponses] = await Promise.all([
    request("/genre/movie/list"),
    ...Array.from({ length: pages }, (_, i) => request("/movie/top_rated", { page: i + 1 })),
  ]);

  const genreNames = Object.fromEntries(genreResponse.genres.map((g) => [g.id, g.name]));
  const seen = new Set();

  return pageResponses
    .flatMap((page) => page.results)
    .filter((raw) => !seen.has(raw.id) && seen.add(raw.id))
    .map((raw) => normalize(raw, genreNames));
}

/** Extra fields shown in the detail view: runtime, tagline, director and top cast. */
export async function fetchDetails(id, signal) {
  const data = await request(`/movie/${id}`, { append_to_response: "credits" }, signal);
  const director = data.credits?.crew?.find((person) => person.job === "Director");

  return {
    runtime: data.runtime || null,
    tagline: data.tagline || null,
    director: director?.name || null,
    cast: (data.credits?.cast || []).slice(0, 5).map((person) => person.name),
  };
}
