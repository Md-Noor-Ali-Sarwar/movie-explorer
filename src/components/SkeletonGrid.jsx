import { PAGE_SIZE } from "../constants/config.js";

export default function SkeletonGrid({ count = PAGE_SIZE }) {
  return (
    <ul className="grid" aria-busy="true" aria-label="Loading movies">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="skeleton">
          <span className="skeleton__poster shimmer" />
          <span className="skeleton__line shimmer" />
          <span className="skeleton__line skeleton__line--short shimmer" />
        </li>
      ))}
    </ul>
  );
}
