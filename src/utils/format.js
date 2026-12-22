export function formatRuntime(minutes) {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatRating(rating) {
  return rating > 0 ? rating.toFixed(1) : "NR";
}

export function formatVotes(votes) {
  if (!votes) return null;
  return new Intl.NumberFormat("en", { notation: "compact" }).format(votes);
}

export function decadeLabel(decade) {
  return `${decade}s`;
}
