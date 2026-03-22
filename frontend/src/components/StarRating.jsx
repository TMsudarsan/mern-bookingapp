import { Star } from 'lucide-react';

export default function StarRating({ rating, maxRating = 5, onRate = null, size = 'md' }) {
  const sizes = { sm: 'w-3.5 h-3.5', md: 'w-5 h-5', lg: 'w-7 h-7' };
  const iconSize = sizes[size] || sizes.md;

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxRating }).map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onRate && onRate(i + 1)}
          className={`transition-transform ${onRate ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
          disabled={!onRate}
        >
          <Star
            className={`${iconSize} transition-colors ${
              i < Math.round(rating)
                ? 'fill-primary-400 text-primary-400'
                : 'text-white/20 fill-white/5'
            }`}
          />
        </button>
      ))}
    </div>
  );
}
