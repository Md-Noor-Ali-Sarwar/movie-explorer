/**
 * Keyless poster lookup used only in sample-data mode (no TMDB key).
 *
 * For each movie it searches English Wikipedia for "<title> <year> film" and uses the lead image of
 * the matching film article, which is normally the theatrical poster. A result is accepted only if
 * the article title matches the movie title, so a wrong poster is never shown; otherwise the app
 * keeps its generated poster tile.
 */
const ENDPOINT = "https://en.wikipedia.org/w/api.php";
const STORAGE_KEY = "movie-explorer:wiki-posters:v1";
const MAX_PARALLEL = 6; // be gentle with Wikipedia

const requests = new Map(); // movie id -> Promise<string | null>
let stored = null; // movie id -> poster url, or "" when we know there is no match

function readStore() {
  if (stored) return stored;
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    stored = {};
  }
  return stored;
}

function writeStore(id, url) {
  readStore()[id] = url || "";
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage unavailable: posters are simply looked up again next visit.
  }
}

/** Instant answer if we've looked this movie up before (url, or null for "no poster"), else undefined. */
export function peekPoster(id) {
  const value = readStore()[id];
  return value === undefined ? undefined : value || null;
}

// --- title matching -------------------------------------------------------------------------

const simplify = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Amélie -> Amelie
    .toLowerCase()
    .replace(/\([^)]*\)/g, "") // drop "(1960 film)"
    .replace(/[^a-z0-9]/g, "");

function titlesMatch(movieTitle, pageTitle) {
  const a = simplify(movieTitle);
  const b = simplify(pageTitle);
  if (a === b) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  // Allow "Star Wars: The Empire Strikes Back" ~ "The Empire Strikes Back", but only for long titles
  return short.length >= 12 && long.includes(short);
}

// --- tiny concurrency limiter ---------------------------------------------------------------

let running = 0;
const queue = [];

function schedule(task) {
  return new Promise((resolve, reject) => {
    queue.push({ task, resolve, reject });
    pump();
  });
}

function pump() {
  while (running < MAX_PARALLEL && queue.length) {
    const { task, resolve, reject } = queue.shift();
    running += 1;
    task()
      .then(resolve, reject)
      .finally(() => {
        running -= 1;
        pump();
      });
  }
}

// --- lookup ---------------------------------------------------------------------------------

async function search(movie) {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    origin: "*", // enables cross-origin requests from the browser
    generator: "search",
    gsrsearch: `${movie.title} ${movie.year} film`,
    gsrlimit: "5",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: "500",
  });

  const response = await fetch(`${ENDPOINT}?${params}`);
  if (!response.ok) throw new Error(`Wikipedia request failed (${response.status})`);
  const data = await response.json();

  const candidates = (data.query?.pages ?? [])
    .filter((page) => page.thumbnail?.source && titlesMatch(movie.title, page.title))
    .sort((a, b) => a.index - b.index);

  // Prefer "Psycho (1960 film)" over "Psycho (1998 film)" when several articles match.
  const exact = candidates.find((page) => page.title.includes(String(movie.year)));
  return (exact ?? candidates[0])?.thumbnail.source ?? null;
}

/** Resolves to a poster URL or null. Results are remembered in memory and in localStorage. */
export function getPoster(movie) {
  const known = peekPoster(movie.id);
  if (known !== undefined) return Promise.resolve(known);

  if (!requests.has(movie.id)) {
    const request = schedule(() => search(movie))
      .then((url) => {
        writeStore(movie.id, url);
        return url;
      })
      .catch((error) => {
        requests.delete(movie.id); // network problem: allow a retry later, don't remember it as a miss
        throw error;
      });
    requests.set(movie.id, request);
  }
  return requests.get(movie.id);
}
