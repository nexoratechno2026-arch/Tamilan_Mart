import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHeart, FiEye, FiShoppingBag, FiStar } from 'react-icons/fi';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatImageUrl, getSmartProductImage, getFallbackImage } from '../services/api';

export default function ProductCard({ product, index = 0 }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const sellingPrice = product.selling_price || (product.price - (product.price * product.discount_percent / 100)).toFixed(2);
  const inWish = isInWishlist(product.id);

  // Collect ONLY original product image URLs provided by the user
  const extraImages = Array.isArray(product.images)
    ? product.images.map(img => typeof img === 'string' ? img : img?.image_url).filter(Boolean)
    : [product.image_url_2, product.image_url_3].filter(Boolean);

  const rawImages = [product.image_url, ...extraImages].filter(Boolean);
  const formattedImages = rawImages.map(url => formatImageUrl(url, product.name)).filter(Boolean);
  const uniqueImages = [...new Set(formattedImages)];
  const activeImages = uniqueImages.length > 0 ? uniqueImages : ['/Home Nest.png'];

  const [currentImgIdx, setCurrentImgIdx] = useState(0);

  // Cycle product images automatically every 3.5 seconds ONLY if 2 or more original images exist
  useEffect(() => {
    if (activeImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImgIdx(prev => (prev + 1) % activeImages.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [activeImages.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="card group overflow-hidden cursor-pointer"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      {/* Image */}
      <div className="relative img-zoom aspect-square overflow-hidden bg-primary-50">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImgIdx}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.7 }}
            transition={{ duration: 0.4 }}
            src={activeImages[currentImgIdx] || '/Home Nest.png'}
            alt={`Home Nest ${product.name?.toLowerCase().includes('soap') ? 'Handmade' : 'Homemade'} ${product.name}`}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/Home Nest.png';
            }}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* Star Rating Showcase (Left Bottom Side of Product Image) */}
        <div className="absolute bottom-2 left-2 z-10 bg-white/95 backdrop-blur-md px-2 py-1 rounded-xl shadow-md border border-white/60 flex items-center gap-1 text-xs font-bold text-dark">
          <span className="text-amber-500">★</span>
          <span>{parseFloat(product.rating || product.avg_rating || (4.3 + (product.id % 5) * 0.12)).toFixed(1)}</span>
          <span className="text-gray-400 text-[10px] font-medium">({product.reviews_count || product.review_count || (product.id * 3 + 8)})</span>
        </div>

        {/* Carousel Indicators for multi-image products (Right Bottom Side) */}
        {activeImages.length > 1 && (
          <div className="absolute bottom-2 right-2 z-10 flex gap-1 bg-black/50 backdrop-blur-xs px-2 py-1.5 rounded-full">
            {activeImages.map((_, i) => (
              <span
                key={i}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  i === currentImgIdx ? 'bg-white w-3' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        )}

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
          onClick={(e) => { e.stopPropagation(); e.preventDefault(); toggleWishlist(product); }}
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
          <span
            className="bg-white text-primary px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-primary hover:text-white transition-colors"
          >
            <FiEye size={14} /> View Details
          </span>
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

        <h3 className="font-bold text-dark text-sm md:text-base leading-tight hover:text-primary transition-colors line-clamp-1">
          {product.name}
        </h3>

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
        <p className="text-[11px] text-amber-700 font-medium mt-0.5">
          🚚 Delivery charges applicable
        </p>

        {/* Add to Cart button */}
        <button
          id={`add-cart-btn-${product.id}`}
          onClick={(e) => { e.stopPropagation(); e.preventDefault(); addToCart(product, 1); }}
          disabled={product.stock === 0}
          className="mt-3 w-full flex items-center justify-center gap-2 bg-primary-50 hover:bg-primary text-primary hover:text-white border border-primary/20 font-bold text-xs py-2 rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <FiShoppingBag size={13} /> {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </motion.div>
  );
}


