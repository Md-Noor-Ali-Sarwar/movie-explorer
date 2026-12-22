# Movie Explorer

A movie browsing app built with React and Vite. Search by title, filter by genre, decade and rating,
sort the results, save favourites, and open any movie for its poster, rating and description.

It runs out of the box on a bundled sample collection (130+ movies) and looks up each poster on
Wikipedia. Add a free TMDB API key and it switches to a live catalogue with official posters.

## Run it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
cd movie-explorer
npm install
npm run dev
```

The app opens at http://localhost:5173.

Other commands:

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Posters

- **Without a TMDB key (sample mode):** each card asks Wikipedia for that film's poster. A poster is used
  only when the Wikipedia article title matches the movie title; otherwise the card keeps a generated
  poster tile. Results are cached in `localStorage`, so each poster is looked up once. Requires internet.
  Code: `src/api/wikipediaPosters.js`.
- **With a TMDB key:** posters come straight from TMDB and Wikipedia is not contacted.

## Use live data from TMDB (optional)

1. Create a free account at https://www.themoviedb.org and request an API key
   (Settings > API). Copy the **API Key** (v3 auth), not the Read Access Token.
2. Copy `.env.example` to `.env` and paste the key:

   ```
   VITE_TMDB_API_KEY=your_key_here
   ```
3. Restart `npm run dev`. Vite only reads `.env` at startup.

The footer changes to the TMDB attribution notice when live data is active. Keep that notice; TMDB's
terms require it.

## Folder structure

```
movie-explorer/
├── index.html                 Vite entry page (fonts, meta tags)
├── package.json
├── vite.config.js
├── .env.example               Template for the optional TMDB key
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx               Mounts <App/> and loads the stylesheets
    ├── App.jsx                Wires hooks and components together
    ├── api/
    │   ├── tmdb.js            TMDB client: parallel page fetch, normalising, details
    │   ├── wikipediaPosters.js Keyless poster lookup for sample mode (matched, cached, throttled)
    │   ├── movieService.js    Chooses TMDB or sample data; memoises requests
    │   └── cache.js           sessionStorage cache with expiry
    ├── data/
    │   └── movies.js          Sample dataset (130+ movies)
    ├── hooks/
    │   ├── useMovies.js       Load state: loading / success / error + retry
    │   ├── useMovieFilters.js All filter state, memoised results and live genre counts
    │   ├── useMovieDetails.js Fetches runtime, director and cast (cancellable)
    │   ├── useFallbackPoster.js Finds a poster for sample-data movies on demand
    │   ├── useFavorites.js    Saved movies, kept in localStorage
    │   └── useDebounce.js     Delays search filtering until typing pauses
    ├── components/
    │   ├── Header.jsx  SearchBar.jsx  FilterPanel.jsx  ResultsBar.jsx
    │   ├── MovieGrid.jsx  MovieCard.jsx  Poster.jsx  Rating.jsx
    │   ├── MovieModal.jsx  SkeletonGrid.jsx  EmptyState.jsx  ErrorState.jsx
    │   ├── Footer.jsx  Icons.jsx
    ├── utils/
    │   ├── filters.js         Pure filter / sort / count functions
    │   └── format.js          Runtime, rating and decade formatting
    ├── constants/
    │   ├── config.js          API key, page size, sort and rating options
    │   └── genres.js          Genre colours for generated posters
    └── styles/
        ├── base.css           Design tokens, reset, accessibility helpers
        ├── components.css     Component styles
        └── layout.css         Page layout and responsive rules (loaded last)
```

## Features

| Feature | Where it lives |
| --- | --- |
| Search by title (debounced) | `SearchBar.jsx`, `useDebounce.js`, `utils/filters.js` |
| Genre filter (multi-select, live counts) | `FilterPanel.jsx`, `countGenres` in `utils/filters.js` |
| Decade filter | `FilterPanel.jsx`, `getDecades` in `utils/filters.js` |
| Minimum rating filter | `FilterPanel.jsx` |
| Saved-only filter and favourites | `useFavorites.js`, `MovieCard.jsx` |
| Sorting (rating, year, title) | `ResultsBar.jsx`, `SORTERS` in `utils/filters.js` |
| Movie detail view (poster, rating, description, director, cast) | `MovieModal.jsx` |
| Loading, empty and error states | `SkeletonGrid.jsx`, `EmptyState.jsx`, `ErrorState.jsx` |

The genre chips show how many movies would remain if you added that genre, taking every other active
filter into account. Chips with no matches are disabled, which keeps people from reaching dead ends.

## Performance choices

- **Parallel fetching.** The genre list and all five pages of results (100 movies) are requested at once
  with `Promise.all`, so the wait is about one round trip instead of six.
- **Caching.** The movie list is cached in `sessionStorage` (30 minutes) and memoised in memory, so
  reloads and re-mounts make no network calls. Detail requests are cached per movie.
- **One filter pass.** Filtering, sorting and genre counts are computed with `useMemo` and only re-run
  when their inputs change.
- **Debounced search.** Typing stays instant; filtering runs 250 ms after the last keystroke.
- **Windowed rendering.** Only 24 cards render at first. "Show more movies" reveals the next batch.
- **Memoised cards.** `MovieCard` is wrapped in `React.memo` and receives stable callbacks, so saving a
  movie re-renders one card, not the whole grid.
- **Lazy images.** Posters use `loading="lazy"`, `decoding="async"` and fixed dimensions to avoid layout shift.
- **Cancelled requests.** Detail fetches use `AbortController`, so closing the modal drops the request.

### Measuring your own numbers

Before quoting figures such as "15% faster rendering" on a resume or in an interview, measure them on your
own machine so you can explain the method:

1. Open React DevTools > Profiler and record filtering with 100+ movies, once on this version and once
   with the optimisations removed (for example, remove `React.memo` and the `useMemo` calls).
2. Compare the commit durations, or run Lighthouse on `npm run preview` and compare the results.
3. For "reduced click-through", count the clicks needed to reach a target movie with and without the
   filters (typing a title, or genre + decade + rating, versus scrolling the full list).

## Customising

- **Change how many movies load:** edit `TMDB_PAGES` in `src/constants/config.js` (20 movies per page).
- **Change the page size:** edit `PAGE_SIZE` in the same file.
- **Add a filter:** add a field to `DEFAULT_FILTERS` and a check in `filterMovies`
  (`src/utils/filters.js`), then a control in `FilterPanel.jsx`.
- **Change the look:** colours and fonts are CSS variables at the top of `src/styles/base.css`.
- **Use a different movie API:** replace `src/api/tmdb.js`. Keep the same movie shape
  (`id, title, year, rating, genres, overview, poster, ...`) and nothing else needs to change.

## Troubleshooting

- **`npm install` fails:** check `node -v` shows 18 or newer.
- **Posters are coloured tiles, not images:** the tile is shown while a poster loads and whenever no
  confident match exists. Check you're online. If most tiles stay, Wikipedia may be blocked on your network;
  add a TMDB key (see above) for full coverage. After changing code, clear the cache with
  `localStorage.removeItem("movie-explorer:wiki-posters:v1")` in the browser console.
- **"TMDB request failed (401)":** the key is wrong, or you pasted the Read Access Token. Use the v3 API Key
  and restart the dev server after editing `.env`.
- **Fonts look different offline:** the Google Fonts links need internet. The app falls back to system fonts.
## UI & Data Source Comparison

| Fallback / Local Dataset View | TMDB / Updated Dataset View |
| --- | --- |
| ![Fallback View](docs/screenshots/fallback-view.png) | ![TMDB View](docs/screenshots/tmdb-view.png) |
