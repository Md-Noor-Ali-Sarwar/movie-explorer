import { useEffect, useRef } from "react";
import useMovieDetails from "../hooks/useMovieDetails.js";
import { formatRuntime, formatVotes } from "../utils/format.js";
import Poster from "./Poster.jsx";
import Rating from "./Rating.jsx";
import { HeartIcon } from "./Icons.jsx";

/**
 * Detail view built on the native <dialog> element, which gives us focus
 * trapping, Escape-to-close and a backdrop without extra libraries.
 */
export default function MovieModal({ movie, isFavorite, onClose, onToggleFavorite }) {
  const dialogRef = useRef(null);
  const { movie: full, loading } = useMovieDetails(movie);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (movie && !dialog.open) dialog.showModal();
    if (!movie && dialog.open) dialog.close();
  }, [movie]);

  // Clicking the dimmed backdrop (the <dialog> element itself) closes the modal.
  const handleClick = (event) => {
    if (event.target === dialogRef.current) onClose();
  };

  const runtime = formatRuntime(full?.runtime);
  const votes = formatVotes(full?.votes);

  return (
    <dialog ref={dialogRef} className="modal" aria-labelledby="modal-title" onClose={onClose} onClick={handleClick}>
      {full && (
        <div className="modal__body">
          <button type="button" className="modal__close btn" onClick={onClose}>
            Close
          </button>

          <div className="modal__poster">
            <Poster key={full.id} movie={full} size="detail" />
          </div>

          <div className="modal__info">
            <h2 id="modal-title" className="modal__title">
              {full.title}
            </h2>

            <div className="modal__facts">
              <span>{full.year}</span>
              {runtime ? <span>{runtime}</span> : loading && <span className="shimmer modal__pending" />}
              <Rating value={full.rating} />
              {votes && <span>{votes} votes</span>}
            </div>

            <ul className="tags" aria-label="Genres">
              {full.genres.map((genre) => (
                <li key={genre}>{genre}</li>
              ))}
            </ul>

            {full.tagline && <p className="modal__tagline">{full.tagline}</p>}
            <p className="modal__overview">{full.overview}</p>

            <dl className="modal__credits">
              {full.director ? (
                <>
                  <dt>Director</dt>
                  <dd>{full.director}</dd>
                </>
              ) : (
                loading && (
                  <>
                    <dt>Director</dt>
                    <dd>
                      <span className="shimmer modal__pending" />
                    </dd>
                  </>
                )
              )}
              {full.cast?.length > 0 && (
                <>
                  <dt>Starring</dt>
                  <dd>{full.cast.join(", ")}</dd>
                </>
              )}
            </dl>

            <button
              type="button"
              className={`btn save-btn${isFavorite ? " is-active" : ""}`}
              aria-pressed={isFavorite}
              onClick={() => onToggleFavorite(full.id)}
            >
              <HeartIcon filled={isFavorite} />
              {isFavorite ? "Saved" : "Save movie"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
