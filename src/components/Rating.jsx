import { formatRating } from "../utils/format.js";
import { StarIcon } from "./Icons.jsx";

export default function Rating({ value }) {
  const label = value > 0 ? `Rated ${formatRating(value)} out of 10` : "Not yet rated";
  return (
    <span className="rating" aria-label={label}>
      <StarIcon />
      <span aria-hidden="true">{formatRating(value)}</span>
    </span>
  );
}
