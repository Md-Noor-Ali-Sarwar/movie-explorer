import { SORT_OPTIONS } from "../constants/config.js";

export default function ResultsBar({ count, total, sort, onSortChange }) {
  return (
    <div className="results-bar">
      <p className="results-bar__count" role="status" aria-live="polite">
        {count === total ? `${total} movies` : `${count} of ${total} movies`}
      </p>
      <label className="results-bar__sort">
        <span>Sort by</span>
        <select value={sort} onChange={(event) => onSortChange(event.target.value)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
