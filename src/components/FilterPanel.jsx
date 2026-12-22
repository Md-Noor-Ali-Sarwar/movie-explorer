import { RATING_OPTIONS } from "../constants/config.js";
import { decadeLabel } from "../utils/format.js";

function Chip({ pressed, disabled, onClick, children, count }) {
  return (
    <button type="button" className="chip" aria-pressed={pressed} disabled={disabled} onClick={onClick}>
      {children}
      {count !== undefined && <span className="chip__count">{count}</span>}
    </button>
  );
}

/**
 * Four filter categories: genre (multi-select, with live counts), decade,
 * minimum rating, and saved-only.
 */
export default function FilterPanel({
  id,
  isOpen,
  filters,
  genres,
  decades,
  favoritesCount,
  canReset,
  onToggleGenre,
  onChange,
  onReset,
}) {
  return (
    <aside id={id} className={`filters${isOpen ? " is-open" : ""}`} aria-label="Filters">
      <fieldset className="filter-group">
        <legend>Genre</legend>
        <p className="filter-hint">Pick more than one to narrow the list.</p>
        <div className="chips">
          {genres.map(({ name, count }) => {
            const selected = filters.genres.includes(name);
            return (
              <Chip
                key={name}
                pressed={selected}
                disabled={count === 0 && !selected}
                count={count}
                onClick={() => onToggleGenre(name)}
              >
                {name}
              </Chip>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="filter-group">
        <legend>Decade</legend>
        <div className="chips">
          <Chip pressed={filters.decade === null} onClick={() => onChange("decade", null)}>
            All
          </Chip>
          {decades.map((decade) => (
            <Chip
              key={decade}
              pressed={filters.decade === decade}
              onClick={() => onChange("decade", filters.decade === decade ? null : decade)}
            >
              {decadeLabel(decade)}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className="filter-group">
        <legend>Minimum rating</legend>
        <div className="segmented">
          {RATING_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filters.minRating === option.value}
              onClick={() => onChange("minRating", option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="filter-group">
        <legend>Saved</legend>
        <label className="check">
          <input
            type="checkbox"
            checked={filters.favoritesOnly}
            onChange={(event) => onChange("favoritesOnly", event.target.checked)}
          />
          Show saved movies only ({favoritesCount})
        </label>
      </fieldset>

      <button type="button" className="btn" onClick={onReset} disabled={!canReset}>
        Clear search and filters
      </button>
    </aside>
  );
}
