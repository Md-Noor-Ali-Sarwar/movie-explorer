import { useEffect, useState } from "react";
import { getMovieDetails } from "../api/movieService.js";

/**
 * Fetches the extra detail fields for the selected movie. In-flight requests are
 * cancelled if the person closes the modal or opens a different movie.
 */
export default function useMovieDetails(movie) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setDetails(null);
    if (!movie) {
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);

    getMovieDetails(movie, { signal: controller.signal })
      .then((full) => {
        setDetails(full);
        setLoading(false);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setLoading(false); // fall back to the list data
      });

    return () => controller.abort();
  }, [movie]);

  return { movie: details ?? movie, loading };
}
