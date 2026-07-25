import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiEye, FiShoppingBag, FiStar } from 'react-icons/fi';
import { useWishlist } from '../context/WishlistContext';
import { formatImageUrl } from '../services/api';

export default function ProductCard({ product, index = 0 }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const sellingPrice = product.selling_price || (product.price - (product.price * product.discount_percent / 100)).toFixed(2);
  const inWish = isInWishlist(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="card group overflow-hidden"
    >
      {/* Image */}
      <div className="relative img-zoom aspect-square overflow-hidden bg-primary-50">
        <img
          src={formatImageUrl(product.image_url)}
          alt={product.name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://placehold.co/400x400/f0faf4/2D6A4F?text=' + encodeURIComponent(product.name.slice(0, 12));
          }}
          loading="lazy"
          className="w-full h-full object-cover"
        />

        {/* Badges (Top-Left Column) */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
          {product.discount_percent > 0 && (
            <span className="bg-red-500 text-white text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded shadow-sm uppercase tracking-wide">
              {product.discount_percent}% OFF
            </span>
          )}
          {product.is_new_arrival === 1 && (
            <span className="bg-amber-500 text-white text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded shadow-sm uppercase tracking-wide">
              New
            </span>
          )}
        </div>

        {/* Wishlist button (Top-Right) */}
        <button
          id={`wishlist-btn-${product.id}`}
          onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}
          className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
            inWish
              ? 'bg-red-500 text-white shadow-md'
              : 'bg-white/90 text-gray-600 hover:bg-red-50 hover:text-red-500 shadow'
          }`}
        >
          <FiHeart size={15} fill={inWish ? 'currentColor' : 'none'} />
        </button>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-dark/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <Link
            to={`/product/${product.id}`}
            id={`view-btn-${product.id}`}
            className="bg-white text-primary px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-primary hover:text-white transition-colors"
          >
            <FiEye size={14} /> View
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full font-semibold">
            {product.category_name || 'Homemade'}
          </span>
          {product.stock <= 5 && product.stock > 0 && (
            <span className="text-[10px] text-red-500 font-bold animate-pulse">Only {product.stock} left</span>
          )}
        </div>

        <Link to={`/product/${product.id}`}>
          <h3 className="font-bold text-dark text-sm md:text-base leading-tight hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>
        <p className="text-gray-500 text-[11px] mt-1 line-clamp-1">{product.short_description}</p>

        {/* Rating Row (Amazon style) */}
        <div className="flex items-center gap-1 mt-1.5">
          <div className="flex text-amber-500">
            {[1, 2, 3, 4, 5].map((s) => {
              const rVal = parseFloat(product.avg_rating) || 4.5;
              return (
                <FiStar
                  key={s}
                  size={12}
                  className={s <= rVal ? 'fill-current text-amber-500' : 'text-gray-200'}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-semibold text-gray-700">
            {(parseFloat(product.avg_rating) || 4.5).toFixed(1)}
          </span>
          <span className="text-[11px] text-gray-400">
            ({product.review_count || Math.floor((product.id * 7) % 35 + 8)})
          </span>
        </div>

        {/* Price Row */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-lg font-extrabold text-primary">₹{Math.round(sellingPrice)}</span>
          {product.discount_percent > 0 && (
            <>
              <span className="text-xs text-gray-400 line-through">M.R.P: ₹{Math.round(product.price)}</span>
              <span className="text-[11px] text-red-500 font-bold">({product.discount_percent}% OFF)</span>
            </>
          )}
        </div>

        {/* Delivery Tag */}
        <p className="text-[11px] text-green-700 font-medium mt-0.5">
          ✓ FREE Delivery
        </p>

        {/* Buttons */}
        <div className="flex gap-2 mt-3">
          <Link
            to={`/product/${product.id}`}
            id={`details-btn-${product.id}`}
            className="flex-1 border border-gray-300 text-dark hover:bg-gray-50 text-xs py-2 rounded-lg font-semibold text-center transition-all"
          >
            Details
          </Link>
          <button
            id={`buynow-btn-${product.id}`}
            onClick={() => navigate('/checkout', { state: { product, quantity: 1 } })}
            className="flex-1 btn-accent py-2 text-xs rounded-lg font-semibold flex items-center justify-center gap-1"
          >
            <FiShoppingBag size={12} /> Buy Now
          </button>
        </div>
      </div>
    </motion.div>
  );
}


