import { useEffect, useState } from "react";
import { PAGE_SIZE } from "../constants/config.js";
import MovieCard from "./MovieCard.jsx";

export default function MovieGrid({ movies, favoriteIds, onSelect, onToggleFavorite }) {
  const [visible, setVisible] = useState(PAGE_SIZE);

  // New results (a filter changed) start again from the first page.
  useEffect(() => setVisible(PAGE_SIZE), [movies]);

  const shown = movies.slice(0, visible);

  return (
    <>
      <ul className="grid">
        {shown.map((movie) => (
          <li key={movie.id}>
            <MovieCard
              movie={movie}
              isFavorite={favoriteIds.has(movie.id)}
              onSelect={onSelect}
              onToggleFavorite={onToggleFavorite}
            />
          </li>
        ))}
      </ul>

      {visible < movies.length && (
        <div className="grid-more">
          <p>
            Showing {shown.length} of {movies.length}
          </p>
          <button type="button" className="btn" onClick={() => setVisible((n) => n + PAGE_SIZE)}>
            Show more movies
          </button>
        </div>
      )}
    </>
  );
}
