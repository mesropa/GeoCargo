'use client';

type RatingStarsProps = {
  value: number;
  onChange?: (next: number) => void;
  size?: 'sm' | 'md';
};

const sizeClass: Record<NonNullable<RatingStarsProps['size']>, string> = {
  sm: 'text-base',
  md: 'text-xl',
};

export default function RatingStars({ value, onChange, size = 'sm' }: RatingStarsProps) {
  const rounded = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= rounded;
        const clickable = typeof onChange === 'function';
        return (
          <button
            key={star}
            type="button"
            disabled={!clickable}
            onClick={() => onChange?.(star)}
            className={`${sizeClass[size]} leading-none ${filled ? 'text-amber-500' : 'text-gray-300 dark:text-gray-600'}`}
            aria-label={`Rate ${star} out of 5`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
