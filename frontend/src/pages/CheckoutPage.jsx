import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa';
import { FiPackage, FiUser, FiMapPin } from 'react-icons/fi';
import { createOrder, formatImageUrl, getFallbackImage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';

const WHATSAPP_NUMBER = '919345121988';

const STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand',
  'West Bengal','Andaman and Nicobar Islands','Chandigarh','Delhi','Jammu and Kashmir',
  'Ladakh','Lakshadweep','Puducherry'
];

export default function CheckoutPage() {
  const location = useLocation();
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const { clearCart } = useCart();

  // Support both single product (Buy Now) and cart checkout
  const { product, quantity: initQty = 1, cartItems: incomingCart } = location.state || {};
  const isCartCheckout = !!incomingCart && incomingCart.length > 0;

  const [qty, setQty] = useState(initQty);

  const [form, setForm] = useState({
    full_name: user?.name || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
    address1: user?.address1 || '',
    address2: user?.address2 || '',
    city: user?.city || '',
    district: user?.district || '',
    state: user?.state || 'Tamil Nadu',
    pincode: user?.pincode || '',
    landmark: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!product && !isCartCheckout) navigate('/products');
  }, [product, isCartCheckout, navigate]);

  if (!product && !isCartCheckout) return null;

  // Compute totals
  const getItemPrice = (p) =>
    parseFloat(p.selling_price || (p.price - (p.price * (p.discount_percent || 0) / 100)));

  const lineItems = isCartCheckout
    ? incomingCart
    : [{ ...product, qty }];

  const sellingPrice = product ? getItemPrice(product) : 0;
  const total = isCartCheckout
    ? incomingCart.reduce((s, i) => s + getItemPrice(i) * i.qty, 0).toFixed(2)
    : (sellingPrice * qty).toFixed(2);

  const onChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    const required = ['full_name', 'mobile', 'address1', 'city', 'district', 'state', 'pincode'];
    for (const k of required) {
      if (!form[k]) { toast.error(`Please fill ${k.replace('_', ' ')}`); return; }
    }
    setLoading(true);
    try {
      const orderItems = isCartCheckout
        ? incomingCart.map(i => ({ product_id: i.id, quantity: i.qty }))
        : [{ product_id: product.id, quantity: qty }];

      const { data } = await createOrder({ ...form, items: orderItems });

      if (data.success) {
        // Build WhatsApp message
        const deliveryAddress = [form.address1, form.address2, form.city, form.district, form.state, form.pincode, form.landmark]
          .filter(Boolean).join(', ');

        const itemsList = isCartCheckout
          ? incomingCart.map(i => `- ${i.name} × ${i.qty}  ₹${(getItemPrice(i) * i.qty).toFixed(2)}`).join('\n')
          : `- ${product.name} × ${qty}  ₹${total}`;

        const msg = `Hello Home Nest! 🌿

I would like to place the following order.

*Items Ordered:*
${itemsList}

*Total Amount: ₹${total}*

*Customer Details:*
Name: ${form.full_name}
Mobile: ${form.mobile}
${form.email ? `Email: ${form.email}\n` : ''}
*Delivery Address:*
${deliveryAddress}

${form.notes ? `*Special Notes:* ${form.notes}\n` : ''}
Order ID: #${data.orderId}

Please confirm my order. Thank you! 🙏`;

        const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
        toast.success('Order placed! Redirecting to WhatsApp... 🚀');
        if (isCartCheckout) clearCart();
        setTimeout(() => {
          window.open(whatsappUrl, '_blank');
          navigate('/orders');
        }, 1500);
      } else {
        toast.error(data.message || 'Failed to place order');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setLoading(false); }
  };

  return (
    <div className="section-padding py-10">
      <SEO title="Checkout – Home Nest" noindex={true} />
      <h1 className="section-title mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-2 space-y-6">
          {/* Customer Details */}
          <div className="card p-6">
            <h2 className="font-bold text-dark text-lg mb-5 flex items-center gap-2">
              <FiUser className="text-primary" /> Customer Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-dark mb-1.5 block">Full Name *</label>
                <input id="checkout-name" type="text" value={form.full_name} onChange={e => onChange('full_name', e.target.value)}
                  className="input-field" placeholder="Your full name" required />
              </div>
              <div>
                <label className="text-sm font-medium text-dark mb-1.5 block">Mobile Number *</label>
                <input id="checkout-mobile" type="tel" value={form.mobile} onChange={e => onChange('mobile', e.target.value)}
                  className="input-field" placeholder="10-digit mobile" required />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-dark mb-1.5 block">Email (Optional)</label>
                <input id="checkout-email" type="email" value={form.email} onChange={e => onChange('email', e.target.value)}
                  className="input-field" placeholder="your@email.com" />
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="card p-6">
            <h2 className="font-bold text-dark text-lg mb-5 flex items-center gap-2">
              <FiMapPin className="text-primary" /> Delivery Address
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-dark mb-1.5 block">Address Line 1 *</label>
                <input id="checkout-addr1" type="text" value={form.address1} onChange={e => onChange('address1', e.target.value)}
                  className="input-field" placeholder="House/Flat No., Street Name" required />
              </div>
              <div>
                <label className="text-sm font-medium text-dark mb-1.5 block">Address Line 2</label>
                <input id="checkout-addr2" type="text" value={form.address2} onChange={e => onChange('address2', e.target.value)}
                  className="input-field" placeholder="Area, Colony (optional)" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-dark mb-1.5 block">City *</label>
                  <input id="checkout-city" type="text" value={form.city} onChange={e => onChange('city', e.target.value)}
                    className="input-field" placeholder="City" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark mb-1.5 block">District *</label>
                  <input id="checkout-district" type="text" value={form.district} onChange={e => onChange('district', e.target.value)}
                    className="input-field" placeholder="District" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark mb-1.5 block">State *</label>
                  <select id="checkout-state" value={form.state} onChange={e => onChange('state', e.target.value)}
                    className="input-field" required>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-dark mb-1.5 block">PIN Code *</label>
                  <input id="checkout-pincode" type="text" value={form.pincode} onChange={e => onChange('pincode', e.target.value)}
                    className="input-field" placeholder="6-digit PIN" maxLength={6} required />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-dark mb-1.5 block">Landmark (Optional)</label>
                <input id="checkout-landmark" type="text" value={form.landmark} onChange={e => onChange('landmark', e.target.value)}
                  className="input-field" placeholder="Near temple, school, etc." />
              </div>
              <div>
                <label className="text-sm font-medium text-dark mb-1.5 block">Special Notes (Optional)</label>
                <textarea id="checkout-notes" value={form.notes} onChange={e => onChange('notes', e.target.value)}
                  className="input-field resize-none" rows={3} placeholder="Any special instructions..." />
              </div>
            </div>
          </div>

          <button
            id="place-order-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-[#25D366] text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 hover:bg-[#1ebe57] transition-colors shadow-lg"
          >
            {loading ? <div className="spinner w-6 h-6 border-white border-2 border-t-transparent" /> : (
              <>
                <FaWhatsapp size={24} />
                Place Order via WhatsApp
              </>
            )}
          </button>
          <p className="text-center text-gray-400 text-sm">
            🔒 Your order will be confirmed via WhatsApp. No payment required right now.
          </p>
        </form>

        {/* Order Summary */}
        <div className="space-y-4">
          <div className="card p-6 sticky top-24">
            <h2 className="font-bold text-dark text-lg mb-5 flex items-center gap-2">
              <FiPackage className="text-primary" /> Order Summary
            </h2>

            {isCartCheckout ? (
              /* Cart mode: list all items */
              <div className="space-y-3 mb-5">
                {incomingCart.map(item => {
                  const ip = getItemPrice(item);
                  return (
                    <div key={item.id} className="flex gap-3 items-center">
                      <img
                        src={formatImageUrl(item.image_url, item.name)}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover bg-primary-50 shrink-0"
                        onError={e => { e.target.onerror=null; e.target.src=getFallbackImage(item.name,48,48); }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-dark line-clamp-1">{item.name}</p>
                        <p className="text-xs text-gray-400">Qty: {item.qty} × ₹{ip.toFixed(2)}</p>
                      </div>
                      <p className="font-bold text-primary text-sm whitespace-nowrap">₹{(ip * item.qty).toFixed(2)}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Single-product mode */
              <div className="flex gap-4 mb-6">
                <img
                  src={formatImageUrl(product.image_url, product.name)}
                  alt={product.name}
                  className="w-20 h-20 rounded-xl object-cover bg-primary-50"
                  onError={e => { e.target.onerror=null; e.target.src=getFallbackImage(product.name,80,80); }}
                />
                <div className="flex-1">
                  <p className="font-semibold text-dark text-sm leading-tight">{product.name}</p>
                  <p className="text-primary font-bold mt-1">₹{sellingPrice}</p>
                  {product.discount_percent > 0 && (
                    <p className="text-xs text-gray-400 line-through">₹{parseFloat(product.price).toFixed(2)}</p>
                  )}
                </div>
              </div>
            )}

            {/* Quantity (single product only) */}
            {!isCartCheckout && (
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-dark">Quantity</span>
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 flex items-center justify-center hover:bg-gray-50" id="co-qty-decrease">−</button>
                  <span id="co-qty-display" className="w-10 text-center font-semibold text-sm">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="w-9 h-9 flex items-center justify-center hover:bg-gray-50" id="co-qty-increase">+</button>
                </div>
              </div>
            )}

            <div className="space-y-2 border-t border-gray-100 pt-4">
              {!isCartCheckout && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Price × {qty}</span>
                  <span className="font-medium">₹{(sellingPrice * qty).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Delivery</span>
                <span className="text-amber-600 font-medium text-xs">Charges applicable</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-100">
                <span className="text-dark">Subtotal</span>
                <span className="text-primary">₹{total}</span>
              </div>
            </div>

            <div className="mt-4 bg-green-50 rounded-xl p-3 flex items-start gap-2">
              <FaWhatsapp className="text-green-600 mt-0.5 shrink-0" size={16} />
              <p className="text-xs text-green-700">After placing order, you'll be redirected to WhatsApp to confirm with us directly.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


