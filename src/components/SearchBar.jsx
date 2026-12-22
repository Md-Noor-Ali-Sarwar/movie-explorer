import { SearchIcon } from "./Icons.jsx";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="search" role="search">
      <label htmlFor="movie-search" className="visually-hidden">
        Search movies by title
      </label>
      <SearchIcon className="search__icon" />
      <input
        id="movie-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by title"
        autoComplete="off"
        spellCheck="false"
      />
    </div>
  );
}
