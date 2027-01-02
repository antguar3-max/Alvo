import { RATINGS } from '@/domain/mind';
import type { Rating } from '@/domain/types';

/** Five choices from worst to best. */
export function RatingPicker({
  label,
  names,
  value,
  onPick,
}: {
  label: string;
  names: Record<Rating, string>;
  value: Rating | null;
  onPick: (rating: Rating) => void;
}) {
  return (
    <div className="rating" role="group" aria-label={label}>
      {RATINGS.map((rating) => (
        <button
          key={rating}
          type="button"
          aria-pressed={rating === value}
          onClick={() => onPick(rating)}
        >
          {names[rating]}
        </button>
      ))}
    </div>
  );
}
