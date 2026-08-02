import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiHeart, FiShoppingBag, FiShoppingCart, FiTruck, FiRefreshCw, FiStar,
  FiChevronLeft, FiChevronRight, FiCheck, FiMinus, FiPlus
} from 'react-icons/fi';
import { GiSolidLeaf } from 'react-icons/gi';
import ProductCard from '../components/ProductCard';
import StarRating from '../components/StarRating';
import SEO from '../components/SEO';
import { getProductById, getReviews, addReview, formatImageUrl, getFallbackImage } from '../services/api';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const [product,  setProduct]  = useState(null);
  const [reviews,  setReviews]  = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [imgIndex, setImgIndex] = useState(0);
  const [qty,      setQty]      = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [myRating,  setMyRating] = useState(0);
  const [myTitle,   setMyTitle]  = useState('');
  const [myBody,    setMyBody]   = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setImgIndex(0);
    setQty(1);
    Promise.all([getProductById(id), getReviews(id)])
      .then(([prod, rev]) => {
        setProduct(prod.data.product);
        setReviews(rev.data.reviews || []);
        setAvgRating(rev.data.avg_rating || 0);
      })
      .catch(() => toast.error('Failed to load product'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBuyNow = () => {
    if (!product) return;
    navigate('/checkout', { state: { product, quantity: qty } });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to write a review'); return; }
    if (!myRating) { toast.error('Please select a rating'); return; }
    setSubmitting(true);
    try {
      await addReview(id, { rating: myRating, title: myTitle, body: myBody });
      toast.success('Review submitted!');
      const { data } = await getReviews(id);
      setReviews(data.reviews || []);
      setAvgRating(data.avg_rating || 0);
      setMyRating(0); setMyTitle(''); setMyBody('');
    } catch { toast.error('Could not submit review'); }
    finally { setSubmitting(false); }
  };

  const images = product ? [formatImageUrl(product.image_url), ...(product.images?.map(i => formatImageUrl(i.image_url)) || [])] : [];
  const uniqueImages = [...new Set(images)];
  const sellingPrice = product ? (product.price - (product.price * product.discount_percent / 100)).toFixed(2) : 0;

  if (loading) return (
    <div className="section-padding py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="skeleton aspect-square rounded-3xl" />
        <div className="space-y-4">
          {Array(6).fill(0).map((_, i) => <div key={i} className="skeleton h-5 rounded" style={{ width: `${Math.random() * 40 + 50}%` }} />)}
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="text-center py-32">
      <p className="text-xl font-semibold text-dark">Product not found</p>
    </div>
  );

  const productImg = formatImageUrl(product.image_url, product.name);
  const productPrice = product.discount_price || product.price;

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': product.name,
    'image': [productImg],
    'description': product.description || `Pure homemade ${product.name} delivered across Tamil Nadu.`,
    'brand': {
      '@type': 'Brand',
      'name': 'Home Nest'
    },
    'offers': {
      '@type': 'Offer',
      'url': `https://www.home-nest.co.in/product/${product.id}`,
      'priceCurrency': 'INR',
      'price': productPrice,
      'availability': product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      'seller': {
        '@type': 'Organization',
        'name': 'Home Nest'
      }
    },
    ...(avgRating > 0 && reviews.length > 0 ? {
      'aggregateRating': {
        '@type': 'AggregateRating',
        'ratingValue': avgRating,
        'reviewCount': reviews.length
      }
    } : {})
  };

  const isSoap = product.name?.toLowerCase().includes('soap');
  const prodType = isSoap ? 'Handmade Natural Soap' : 'Fresh Homemade Product';

  return (
    <div className="section-padding py-10 pb-24 md:pb-10">
      <SEO
        title={`${product.name} | ${prodType} | Home Nest`}
        description={product.description ? product.description.slice(0, 160) : `${isSoap ? 'Handmade' : 'Fresh homemade'} ${product.name} from Home Nest. Crafted with natural ingredients for everyday care.`}
        keywords={`${product.name}, ${isSoap ? 'handmade soap' : 'homemade food'}, natural product, Home Nest, buy ${product.name} online`}
        canonicalPath={`/product/${product.id}`}
        ogImage={productImg}
        ogType="product"
        jsonLd={productJsonLd}
      />
      {/* Product Main */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <div>
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-primary-50 mb-4 img-zoom">
            <img
              src={formatImageUrl(uniqueImages[imgIndex] || product.image_url, product.name)}
              alt={`Home Nest ${isSoap ? 'Handmade' : 'Homemade'} ${product.name}`}
              className="w-full h-full object-cover"
              onError={e => {
                e.target.onerror = null;
                e.target.src = getFallbackImage(product.name, 600, 600);
              }}
            />
            {product.discount_percent > 0 && (
              <span className="badge-discount text-sm px-3 py-1">{product.discount_percent}% OFF</span>
            )}
            {uniqueImages.length > 1 && (
              <>
                <button onClick={() => setImgIndex((imgIndex - 1 + uniqueImages.length) % uniqueImages.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors">
                  <FiChevronLeft />
                </button>
                <button onClick={() => setImgIndex((imgIndex + 1) % uniqueImages.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors">
                  <FiChevronRight />
                </button>
              </>
            )}
          </div>
          {/* Thumbnails */}
          {uniqueImages.length > 1 && (
            <div className="flex gap-3">
              {uniqueImages.map((img, i) => (
                <button key={i} onClick={() => setImgIndex(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${i === imgIndex ? 'border-primary' : 'border-gray-200'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-5">
          <div>
            <span className="text-sm text-primary font-semibold bg-primary-50 px-3 py-1 rounded-full">{product.category_name}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-dark leading-tight">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <StarRating rating={parseFloat(avgRating)} size={18} />
            <span className="font-semibold text-dark">{avgRating}</span>
            <span className="text-gray-400 text-sm">({reviews.length} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-black text-primary">₹{sellingPrice}</span>
            {product.discount_percent > 0 && (
              <>
                <span className="text-xl text-gray-400 line-through">₹{parseFloat(product.price).toFixed(2)}</span>
                <span className="bg-green-100 text-green-700 text-sm font-semibold px-2 py-0.5 rounded-full">
                  Save ₹{(product.price - sellingPrice).toFixed(2)}
                </span>
              </>
            )}
          </div>

          <p className="text-gray-600 leading-relaxed">{product.short_description}</p>

          {/* Meta */}
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2 bg-primary-50 px-3 py-2 rounded-xl">
              <GiSolidLeaf className="text-primary" /> <span>Weight: <strong>{product.weight}</strong></span>
            </div>
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${product.stock > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              <FiCheck /> <span>{product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}</span>
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <span className="font-semibold text-dark">Quantity:</span>
            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors" id="qty-decrease">
                <FiMinus size={14} />
              </button>
              <span id="qty-display" className="w-12 text-center font-semibold">{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors" id="qty-increase">
                <FiPlus size={14} />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 flex-wrap">
            <button
              id="detail-addcart-btn"
              onClick={() => { addToCart(product, qty); }}
              disabled={product.stock === 0}
              className="btn-primary flex-1 min-w-[140px] flex items-center justify-center gap-2 sm:py-3.5 py-2.5 text-sm sm:text-base"
            >
              <FiShoppingCart size={16} /> Add to Cart
            </button>
            <button
              id="detail-buynow-btn"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="btn-accent flex-1 min-w-[140px] flex items-center justify-center gap-2 sm:py-3.5 py-2.5 text-sm sm:text-base"
            >
              <FiShoppingBag /> Buy Now
            </button>
            <button
              id="detail-wishlist-btn"
              onClick={() => toggleWishlist(product)}
              className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${
                isInWishlist(product.id) ? 'bg-red-500 border-red-500 text-white' : 'border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-400'
              }`}
            >
              <FiHeart size={18} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Delivery & Return */}
          <div className="space-y-3 border-t border-gray-100 pt-5">
            <div className="flex items-start gap-3">
              <FiTruck className="text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-dark">Delivery Information</p>
                <p className="text-xs text-gray-500">{product.delivery_info}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FiRefreshCw className="text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-dark">Return Policy</p>
                <p className="text-xs text-gray-500">{product.return_policy}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== TABS ===== */}
      <div className="mb-16">
        <div className="flex border-b border-gray-200 overflow-x-auto">
          {['description', 'ingredients', 'usage', 'reviews'].map(tab => (
            <button
              key={tab}
              id={`tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 font-semibold text-sm capitalize whitespace-nowrap transition-colors border-b-2 -mb-[2px] ${
                activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-dark'
              }`}
            >
              {tab === 'usage' ? 'Usage' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="mt-6 card p-6 md:p-8">
          {activeTab === 'description' && <p className="text-gray-600 leading-relaxed">{product.description}</p>}
          {activeTab === 'ingredients' && (
            <div>
              <h3 className="font-bold text-dark mb-3">Ingredients</h3>
              <p className="text-gray-600">{product.ingredients}</p>
            </div>
          )}
          {activeTab === 'usage' && (
            <div>
              <h3 className="font-bold text-dark mb-3">Usage Instructions</h3>
              <p className="text-gray-600">{product.usage_instructions}</p>
            </div>
          )}
          {activeTab === 'reviews' && (
            <div className="space-y-8">
              {/* Summary */}
              <div className="flex items-center gap-6 p-5 bg-primary-50 rounded-2xl">
                <div className="text-center">
                  <p className="text-5xl font-black text-primary">{avgRating}</p>
                  <StarRating rating={parseFloat(avgRating)} size={18} />
                  <p className="text-xs text-gray-500 mt-1">{reviews.length} reviews</p>
                </div>
              </div>

              {/* Reviews list */}
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
                ) : reviews.map(r => (
                  <div key={r.id} className="border border-gray-100 rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {r.user_name?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-dark text-sm">{r.user_name}</p>
                        <p className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                      </div>
                      <div className="ml-auto">
                        <StarRating rating={r.rating} size={14} />
                      </div>
                    </div>
                    {r.title && <p className="font-semibold text-dark text-sm mb-1">{r.title}</p>}
                    {r.body  && <p className="text-gray-600 text-sm">{r.body}</p>}
                  </div>
                ))}
              </div>

              {/* Write review */}
              <div className="border-t border-gray-100 pt-6">
                <h4 className="font-bold text-dark mb-4">Write a Review</h4>
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-dark mb-2 block">Your Rating *</label>
                    <StarRating rating={myRating} interactive onRate={setMyRating} size={28} />
                  </div>
                  <input
                    type="text"
                    placeholder="Review title (optional)"
                    value={myTitle}
                    onChange={e => setMyTitle(e.target.value)}
                    className="input-field"
                    id="review-title-input"
                  />
                  <textarea
                    placeholder="Share your experience..."
                    value={myBody}
                    onChange={e => setMyBody(e.target.value)}
                    rows={4}
                    className="input-field resize-none"
                    id="review-body-input"
                  />
                  <button
                    type="submit"
                    id="review-submit-btn"
                    disabled={submitting}
                    className="btn-primary"
                  >
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===== RELATED PRODUCTS ===== */}
      {product.related?.length > 0 && (
        <div className="mb-8">
          <h2 className="section-title mb-8">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {product.related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-gray-100 p-3 z-40 shadow-2xl flex items-center justify-between gap-3">
        <div>
          <span className="block text-xs text-gray-500 font-medium">Total Price</span>
          <span className="text-lg font-extrabold text-primary">₹{(sellingPrice * qty).toFixed(2)}</span>
        </div>
        <div className="flex gap-2 flex-1 justify-end max-w-[240px]">
          <button
            onClick={() => toggleWishlist(product)}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
              isInWishlist(product.id) ? 'bg-red-500 border-red-500 text-white' : 'border-gray-200 text-gray-500'
            }`}
          >
            <FiHeart size={18} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={handleBuyNow}
            disabled={product.stock === 0}
            className="btn-accent flex-1 py-2.5 rounded-xl font-bold flex items-center justify-center gap-1 text-sm shadow-md"
          >
            <FiShoppingBag size={16} /> Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}


