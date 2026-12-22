import { useCallback, useEffect, useState } from "react";
import { getMovies } from "../api/movieService.js";

/** Loads the movie list and exposes loading / error state plus a retry function. */
export default function useMovies() {
  const [state, setState] = useState({ movies: [], status: "loading", error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ movies: [], status: "loading", error: null });

    getMovies()
      .then((movies) => active && setState({ movies, status: "success", error: null }))
      .catch((error) => active && setState({ movies: [], status: "error", error: error.message }));

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, retry };
}
