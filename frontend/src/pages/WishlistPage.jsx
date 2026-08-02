import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHeart, FiShoppingBag, FiTrash2 } from 'react-icons/fi';
import { useWishlist } from '../context/WishlistContext';
import { formatImageUrl, getFallbackImage } from '../services/api';
import SEO from '../components/SEO';

export default function WishlistPage() {
  const { wishlist, toggleWishlist, loading } = useWishlist();
  const navigate = useNavigate();

  if (loading) return (
    <div className="section-padding py-10">
      <SEO title="My Wishlist – Home Nest" noindex={true} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array(4).fill(0).map((_, i) => (
          <div key={i} className="skeleton h-64 rounded-2xl" />
        ))}
      </div>
    </div>
  );

  return (
    <div className="section-padding py-10">
      <SEO title="My Wishlist – Home Nest" noindex={true} />
      <div className="flex items-center gap-3 mb-8">
        <FiHeart className="text-primary" size={28} />
        <h1 className="section-title">My Wishlist</h1>
        <span className="bg-primary-100 text-primary text-sm font-semibold px-3 py-1 rounded-full">{wishlist.length} items</span>
      </div>

      {wishlist.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-32">
          <FiHeart size={80} className="text-gray-200 mx-auto mb-4" />
          <p className="text-2xl font-bold text-dark mb-3">Your wishlist is empty</p>
          <p className="text-gray-500 mb-8">Start adding products you love!</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {wishlist.map((product, i) => {
              const sellingPrice = product.selling_price || (product.price - (product.price * product.discount_percent / 100)).toFixed(2);
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, height: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card overflow-hidden group"
                >
                  <div className="relative aspect-square img-zoom overflow-hidden bg-primary-50">
                    <img
                      src={formatImageUrl(product.image_url, product.name)}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={e => {
                        e.target.onerror = null;
                        e.target.src = getFallbackImage(product.name, 400, 400);
                      }}
                    />
                    <button
                      id={`wishlist-remove-${product.id}`}
                      onClick={() => toggleWishlist(product)}
                      className="absolute top-3 right-3 w-9 h-9 bg-red-500 text-white rounded-full flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-primary font-medium mb-1">{product.category_name}</p>
                    <Link to={`/product/${product.id}`} className="font-semibold text-dark hover:text-primary text-sm line-clamp-2 block mb-2">
                      {product.name}
                    </Link>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-lg font-bold text-primary">₹{sellingPrice}</span>
                      {product.discount_percent > 0 && (
                        <span className="text-sm text-gray-400 line-through">₹{parseFloat(product.price).toFixed(2)}</span>
                      )}
                    </div>
                    <button
                      id={`wishlist-buy-${product.id}`}
                      onClick={() => navigate('/checkout', { state: { product, quantity: 1 } })}
                      className="btn-accent w-full py-2.5 text-sm flex items-center justify-center gap-2"
                    >
                      <FiShoppingBag size={14} /> Buy Now
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}


