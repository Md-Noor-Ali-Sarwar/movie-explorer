import SearchBar from "./SearchBar.jsx";
import { SlidersIcon } from "./Icons.jsx";

export default function Header({ query, onQueryChange, activeCount, filtersOpen, onToggleFilters }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <h1 className="wordmark">Movie Explorer</h1>
        <SearchBar value={query} onChange={onQueryChange} />
        <button
          type="button"
          className="filters-toggle btn"
          aria-expanded={filtersOpen}
          aria-controls="filters"
          onClick={onToggleFilters}
        >
          <SlidersIcon />
          Filters{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>
      </div>
    </header>
  );
}
