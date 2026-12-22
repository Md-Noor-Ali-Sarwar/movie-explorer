import { useState } from "react";
import { hueForMovie } from "../constants/genres.js";
import useFallbackPoster from "../hooks/useFallbackPoster.js";

/**
 * Shows the movie poster image. Until an image has loaded (or when there isn't one) it draws a
 * typographic poster coloured by the movie's first genre, so a card is never blank.
 * Built from <span>s so it can sit inside a <button>.
 */
export default function Poster({ movie, size = "card" }) {
  const found = useFallbackPoster(movie);
  const src =
    (size === "detail" ? movie.posterLarge || movie.poster : movie.poster) || found || null;

  const [failedSrc, setFailedSrc] = useState(null);
  const [loadedSrc, setLoadedSrc] = useState(null);

  const canShowImage = src && failedSrc !== src;
  const loaded = canShowImage && loadedSrc === src;

  return (
    <span className={`poster poster--${size}`} style={{ "--hue": hueForMovie(movie) }}>
      {!loaded && (
        <span className="poster__fallback" role="img" aria-label={`${movie.title} (${movie.year})`}>
          <span className="poster__title">{movie.title}</span>
          <span className="poster__year">{movie.year}</span>
        </span>
      )}

      {canShowImage && (
        <img
          key={src}
          ref={(img) => {
            // Handles images that finished loading from cache before React attached onLoad.
            if (img?.complete && img.naturalWidth > 0) setLoadedSrc(src);
          }}
          className={loaded ? "is-loaded" : undefined}
          src={src}
          alt={loaded ? `${movie.title} poster` : ""}
          width="342"
          height="513"
          loading={size === "detail" ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
        />
      )}
    </span>
  );
}
