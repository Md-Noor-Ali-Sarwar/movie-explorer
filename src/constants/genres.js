// Base hue (0-360) used to colour the generated poster for a movie's first genre.
export const GENRE_HUES = {
  Action: 14,
  Adventure: 34,
  Animation: 188,
  Comedy: 44,
  Crime: 285,
  Drama: 340,
  Family: 160,
  Fantasy: 262,
  History: 24,
  Horror: 356,
  Music: 310,
  Mystery: 218,
  Romance: 328,
  "Science Fiction": 200,
  Thriller: 240,
  War: 96,
  Western: 30,
};

export const DEFAULT_HUE = 340;

/** Base hue for the first genre, nudged by +/-15 degrees (stable per movie) so neighbours differ. */
export function hueForMovie(movie) {
  const base = GENRE_HUES[movie.genres?.[0]] ?? DEFAULT_HUE;
  const nudge = ((movie.id * 37) % 31) - 15;
  return (base + nudge + 360) % 360;
}
