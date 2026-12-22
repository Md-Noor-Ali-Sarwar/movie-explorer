export default function EmptyState({ query, favoritesOnly, hasFavorites, onReset }) {
  let title = "No movies match these filters";
  let hint = "Try removing a genre or lowering the minimum rating.";

  if (favoritesOnly && !hasFavorites) {
    title = "You haven't saved any movies yet";
    hint = "Select the heart on a poster to save it here.";
  } else if (query.trim()) {
    title = `No titles match "${query.trim()}"`;
    hint = "Check the spelling or search for a shorter part of the title.";
  }

  return (
    <div className="state" role="status">
      <h2>{title}</h2>
      <p>{hint}</p>
      <button type="button" className="btn btn--primary" onClick={onReset}>
        Clear search and filters
      </button>
    </div>
  );
}
