export default function ErrorState({ message, onRetry }) {
  return (
    <div className="state" role="alert">
      <h2>Movies couldn't be loaded</h2>
      <p>{message || "Something went wrong while contacting the movie service."}</p>
      <button type="button" className="btn btn--primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
