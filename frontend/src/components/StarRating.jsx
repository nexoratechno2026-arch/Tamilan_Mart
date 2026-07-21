import { FiStar } from 'react-icons/fi';

export default function StarRating({ rating = 0, max = 5, size = 16, interactive = false, onRate }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onRate && onRate(i + 1)}
          className={`transition-transform ${interactive ? 'hover:scale-125 cursor-pointer' : 'cursor-default'}`}
        >
          <FiStar
            size={size}
            className={i < Math.round(rating) ? 'star-filled fill-current' : 'star-empty'}
          />
        </button>
      ))}
    </div>
  );
}


