import { USE_TMDB } from "../constants/config.js";

export default function Footer() {
  return (
    <footer className="site-footer">
      {USE_TMDB ? (
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      ) : (
        <p>
          Showing the built-in sample collection, with posters matched from Wikipedia where available. Add a
          free TMDB API key in <code>.env</code> to load a live catalogue with official posters.
        </p>
      )}
    </footer>
  );
}
