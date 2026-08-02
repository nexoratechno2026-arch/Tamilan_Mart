import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiShoppingCart, FiTrash2, FiMinus, FiPlus, FiArrowRight, FiPackage } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { formatImageUrl, getFallbackImage } from '../services/api';
import SEO from '../components/SEO';

const fmt = (n) => parseFloat(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function CartPage() {
  const { cartItems, removeFromCart, updateQty, clearCart, cartTotal } = useCart();
  const navigate = useNavigate();

  const getPrice = (item) =>
    parseFloat(item.selling_price || (item.price - (item.price * (item.discount_percent || 0) / 100)));

  const handleCheckout = () => {
    navigate('/checkout', { state: { cartItems } });
  };

  /* ── Empty state ── */
  if (cartItems.length === 0) return (
    <div className="section-padding py-16">
      <SEO title="Shopping Cart – Home Nest" noindex={true} />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center text-center py-8"
      >
        <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center mb-6">
          <FiShoppingCart size={40} className="text-primary opacity-50" />
        </div>
        <h2 className="text-2xl font-bold text-dark mb-3">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 max-w-sm">
          Add products to your cart and checkout all at once!
        </p>
        <Link to="/products" className="btn-primary flex items-center gap-2">
          <FiPackage size={16} /> Browse Products
        </Link>
      </motion.div>
    </div>
  );

  return (
    <div className="section-padding py-10">
      <SEO title="Shopping Cart – Home Nest" noindex={true} />
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <FiShoppingCart className="text-primary" size={28} />
          <h1 className="section-title">My Cart</h1>
          <span className="bg-primary-100 text-primary text-sm font-semibold px-3 py-1 rounded-full">
            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
          </span>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-red-500 hover:bg-red-50 border border-red-200 font-bold px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5"
        >
          <FiTrash2 size={13} /> Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {cartItems.map((item, i) => {
              const price = getPrice(item);
              const lineTotal = price * item.qty;
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -60, scale: 0.95 }}
                  transition={{ delay: i * 0.04 }}
                  className="card p-4 flex gap-4 items-center"
                >
                  {/* Image */}
                  <img
                    src={formatImageUrl(item.image_url, item.name)}
                    alt={item.name}
                    className="w-20 h-20 rounded-xl object-cover bg-primary-50 shrink-0 cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => navigate(`/product/${item.id}`)}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getFallbackImage(item.name, 80, 80);
                    }}
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p
                      className="font-bold text-dark text-sm leading-tight line-clamp-2 cursor-pointer hover:text-primary transition-colors"
                      onClick={() => navigate(`/product/${item.id}`)}
                    >
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.category_name || 'Home Nest'}</p>
                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span className="text-primary font-extrabold">₹{fmt(price)}</span>
                      {item.discount_percent > 0 && (
                        <span className="text-xs text-gray-400 line-through">₹{fmt(item.price)}</span>
                      )}
                    </div>
                  </div>

                  {/* Right: qty + remove */}
                  <div className="flex flex-col items-end gap-3 shrink-0">
                    {/* Quantity stepper */}
                    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                      <button
                        onClick={() => item.qty === 1 ? removeFromCart(item.id) : updateQty(item.id, item.qty - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-500"
                      >
                        {item.qty === 1 ? <FiTrash2 size={13} className="text-red-400" /> : <FiMinus size={13} />}
                      </button>
                      <span className="w-9 text-center font-bold text-sm text-dark">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-500"
                      >
                        <FiPlus size={13} />
                      </button>
                    </div>

                    {/* Line total */}
                    <span className="font-bold text-dark text-sm">₹{fmt(lineTotal)}</span>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-[10px] text-red-400 hover:text-red-600 font-semibold transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24 space-y-5">
            <h2 className="font-bold text-dark text-lg">Order Summary</h2>

            {/* Item breakdown */}
            <div className="space-y-2">
              {cartItems.map(item => {
                const price = getPrice(item);
                return (
                  <div key={item.id} className="flex justify-between text-xs text-gray-500">
                    <span className="line-clamp-1 flex-1 pr-2">{item.name} × {item.qty}</span>
                    <span className="font-semibold text-dark whitespace-nowrap">₹{fmt(price * item.qty)}</span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold">₹{fmt(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Delivery</span>
                <span className="text-amber-600 font-semibold text-xs">Charges applicable</span>
              </div>
            </div>

            <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-100">
              <span className="text-dark">Subtotal</span>
              <span className="text-primary">₹{fmt(cartTotal)}</span>
            </div>

            <p className="text-[10px] text-gray-400 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
              🚚 Delivery charges will be communicated by Home Nest team via WhatsApp after order confirmation.
            </p>

            {/* Checkout */}
            <button
              id="cart-checkout-btn"
              onClick={handleCheckout}
              className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-base font-bold"
            >
              Proceed to Checkout <FiArrowRight size={18} />
            </button>

            {/* WhatsApp note */}
            <div className="bg-green-50 rounded-xl p-3 flex items-start gap-2">
              <FaWhatsapp className="text-green-600 mt-0.5 shrink-0" size={15} />
              <p className="text-xs text-green-700">
                Your order will be confirmed via WhatsApp. Delivery charges will be added before final payment.
              </p>
            </div>

            {/* Continue shopping */}
            <Link
              to="/products"
              className="block text-center text-sm text-primary font-semibold hover:underline"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
