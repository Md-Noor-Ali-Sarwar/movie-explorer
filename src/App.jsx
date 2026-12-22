import { useCallback, useState } from "react";
import EmptyState from "./components/EmptyState.jsx";
import ErrorState from "./components/ErrorState.jsx";
import FilterPanel from "./components/FilterPanel.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import MovieGrid from "./components/MovieGrid.jsx";
import MovieModal from "./components/MovieModal.jsx";
import ResultsBar from "./components/ResultsBar.jsx";
import SkeletonGrid from "./components/SkeletonGrid.jsx";
import useFavorites from "./hooks/useFavorites.js";
import useMovieFilters from "./hooks/useMovieFilters.js";
import useMovies from "./hooks/useMovies.js";

export default function App() {
  const { movies, status, error, retry } = useMovies();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { filters, results, genres, decades, activeCount, isFiltering, setFilter, toggleGenre, reset } =
    useMovieFilters(movies, favoriteIds);

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Stable callbacks keep the memoised <MovieCard>s from re-rendering needlessly.
  const openMovie = useCallback((movie) => setSelectedMovie(movie), []);
  const closeMovie = useCallback(() => setSelectedMovie(null), []);
  const handleQuery = useCallback((value) => setFilter("query", value), [setFilter]);
  const handleSort = useCallback((value) => setFilter("sort", value), [setFilter]);
  const toggleFilters = useCallback(() => setFiltersOpen((open) => !open), []);

  const isLoading = status === "loading";
  const hasError = status === "error";

  return (
    <>
      <Header
        query={filters.query}
        onQueryChange={handleQuery}
        activeCount={activeCount}
        filtersOpen={filtersOpen}
        onToggleFilters={toggleFilters}
      />

      <div className="app-body">
        <FilterPanel
          id="filters"
          isOpen={filtersOpen}
          filters={filters}
          genres={genres}
          decades={decades}
          favoritesCount={favoriteIds.size}
          canReset={isFiltering}
          onToggleGenre={toggleGenre}
          onChange={setFilter}
          onReset={reset}
        />

        <main className="results">
          {hasError && <ErrorState message={error} onRetry={retry} />}
          {isLoading && <SkeletonGrid />}

          {status === "success" && (
            <>
              <ResultsBar
                count={results.length}
                total={movies.length}
                sort={filters.sort}
                onSortChange={handleSort}
              />

              {results.length > 0 ? (
                <MovieGrid
                  movies={results}
                  favoriteIds={favoriteIds}
                  onSelect={openMovie}
                  onToggleFavorite={toggleFavorite}
                />
              ) : (
                <EmptyState
                  query={filters.query}
                  favoritesOnly={filters.favoritesOnly}
                  hasFavorites={favoriteIds.size > 0}
                  onReset={reset}
                />
              )}
            </>
          )}
        </main>
      </div>

      <Footer />

      <MovieModal
        movie={selectedMovie}
        isFavorite={selectedMovie ? favoriteIds.has(selectedMovie.id) : false}
        onClose={closeMovie}
        onToggleFavorite={toggleFavorite}
      />
    </>
  );
}
