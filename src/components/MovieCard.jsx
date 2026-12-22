import { memo } from "react";
import Poster from "./Poster.jsx";
import Rating from "./Rating.jsx";
import { HeartIcon } from "./Icons.jsx";

/**
 * Wrapped in React.memo: with 100+ cards on screen, toggling a favourite or
 * paging only re-renders the cards whose props actually changed.
 */
function MovieCard({ movie, isFavorite, onSelect, onToggleFavorite }) {
  return (
    <article className="card">
      <button
        type="button"
        className="card__open"
        onClick={() => onSelect(movie)}
        aria-label={`${movie.title}, ${movie.year}. View details`}
      >
        <Poster movie={movie} />
        <span className="card__title">{movie.title}</span>
        <span className="card__meta">
          <span>{movie.year}</span>
          <Rating value={movie.rating} />
        </span>
      </button>

      <button
        type="button"
        className="fav"
        aria-pressed={isFavorite}
        aria-label={isFavorite ? `Remove ${movie.title} from saved` : `Save ${movie.title}`}
        onClick={() => onToggleFavorite(movie.id)}
      >
        <HeartIcon filled={isFavorite} />
      </button>
    </article>
  );
}

export default memo(MovieCard);
