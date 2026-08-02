import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPackage, FiClock, FiChevronDown, FiChevronUp, FiTruck, FiXCircle, FiTrash2 } from 'react-icons/fi';
import { getUserOrders, getOrderById, updateOrderStatus, deleteOrder, formatImageUrl, getFallbackImage } from '../services/api';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  Pending:   'bg-yellow-100 text-yellow-700',
  Confirmed: 'bg-blue-100 text-blue-700',
  Packed:    'bg-purple-100 text-purple-700',
  Shipped:   'bg-indigo-100 text-indigo-700',
  Delivered: 'bg-green-100 text-green-700',
  Cancelled: 'bg-red-100 text-red-700',
  'Replacement Requested': 'bg-orange-100 text-orange-700',
};

const STATUS_STEPS = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];

export default function OrdersPage() {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [details,  setDetails]  = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    getUserOrders()
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm(`Are you sure you want to cancel order #${orderId}?`)) return;
    try {
      const { data } = await updateOrderStatus(orderId, 'Cancelled');
      if (data.success) {
        toast.success(`Order #${orderId} has been cancelled successfully.`);
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Cancelled' } : o));
        setDetails(prev => {
          if (prev[orderId]) {
            return { ...prev, [orderId]: { ...prev[orderId], status: 'Cancelled' } };
          }
          return prev;
        });
      } else {
        toast.error('Failed to cancel order.');
      }
    } catch {
      toast.error('Failed to cancel order.');
    }
  };

  const handleReplaceOrder = async (orderId) => {
    if (!window.confirm(`Are you sure you want to request a replacement for order #${orderId}?`)) return;
    try {
      const { data } = await updateOrderStatus(orderId, 'Replacement Requested');
      if (data.success) {
        toast.success(`Replacement request submitted. Redirecting to WhatsApp... 🚀`);
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Replacement Requested' } : o));
        
        // Build WhatsApp message
        const detail = details[orderId] || {};
        const itemsList = detail.items?.map(item => `- ${item.name} (Qty: ${item.quantity})`).join('\n') || '';
        
        const msg = `Hello Home Nest! 🌿

I would like to request a *Replacement* for my order #${orderId} as some items were damaged/incorrect.

*Order Details:*
Order ID: #${orderId}
Items:
${itemsList}

*Customer Details:*
Name: ${detail.full_name || ''}
Mobile: ${detail.mobile || ''}

Please process my replacement request. Thank you! 🙏`;

        const whatsappUrl = `https://wa.me/919345121988?text=${encodeURIComponent(msg)}`;

        setDetails(prev => {
          if (prev[orderId]) {
            return { ...prev, [orderId]: { ...prev[orderId], status: 'Replacement Requested' } };
          }
          return prev;
        });

        setTimeout(() => {
          window.open(whatsappUrl, '_blank');
        }, 1200);
      } else {
        toast.error('Failed to request replacement.');
      }
    } catch {
      toast.error('Failed to request replacement.');
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm(`Remove order #${orderId} from history?`)) return;
    try {
      const { data } = await deleteOrder(orderId);
      if (data.success) {
        toast.success(`Order #${orderId} removed.`);
        setOrders(prev => prev.filter(o => o.id !== orderId));
      } else {
        toast.error('Failed to remove order.');
      }
    } catch {
      toast.error('Failed to remove order.');
    }
  };

  const handleClearAllOrders = async () => {
    if (!window.confirm('Are you sure you want to clear all your order history?')) return;
    try {
      for (const o of orders) {
        await deleteOrder(o.id);
      }
      setOrders([]);
      toast.success('All order history cleared.');
    } catch {
      toast.error('Failed to clear orders.');
    }
  };

  const toggleOrder = async (orderId) => {
    if (expanded === orderId) { setExpanded(null); return; }
    setExpanded(orderId);
    if (!details[orderId]) {
      try {
        const { data } = await getOrderById(orderId);
        setDetails(d => ({ ...d, [orderId]: data.order }));
      } catch {}
    }
  };

  if (loading) return (
    <div className="section-padding py-10 space-y-4">
      {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
    </div>
  );

  return (
    <div className="section-padding py-10">
      <SEO title="My Orders – Home Nest" noindex={true} />
      <div className="flex items-center justify-between gap-3 mb-8">
        <div className="flex items-center gap-3">
          <FiPackage className="text-primary" size={28} />
          <h1 className="section-title">My Orders</h1>
          <span className="bg-primary-100 text-primary text-sm font-semibold px-3 py-1 rounded-full">{orders.length}</span>
        </div>
        {orders.length > 0 && (
          <button
            onClick={handleClearAllOrders}
            className="text-xs text-red-600 hover:bg-red-50 border border-red-200 font-bold px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5"
          >
            <FiTrash2 size={13} /> Clear Order History
          </button>
        )}
      </div>

      {orders.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-32">
          <FiPackage size={80} className="text-gray-200 mx-auto mb-4" />
          <p className="text-2xl font-bold text-dark mb-3">No orders yet</p>
          <p className="text-gray-500 mb-8">Place your first order today!</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => {
            const detail = details[order.id];
            const statusStep = STATUS_STEPS.indexOf(order.status);
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card overflow-hidden"
              >
                {/* Order header */}
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                      <FiPackage className="text-primary" size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-dark">Order #{order.id}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        <FiClock size={11} />
                        {new Date(order.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-1">{order.product_names}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-bold text-primary text-lg">₹{parseFloat(order.total_amount).toFixed(2)}</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status] || ''}`}>
                        {order.status}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      title="Delete Order"
                      className="w-9 h-9 rounded-xl border border-red-100 bg-red-50/50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors"
                    >
                      <FiTrash2 size={15} />
                    </button>
                    <button
                      id={`order-expand-${order.id}`}
                      onClick={() => toggleOrder(order.id)}
                      className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      {expanded === order.id ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {/* Order progress */}
                {order.status !== 'Cancelled' && (
                  <div className="px-5 pb-4">
                    <div className="flex items-center gap-0">
                      {STATUS_STEPS.map((step, idx) => (
                        <div key={step} className="flex items-center flex-1">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 shrink-0 ${
                            idx <= statusStep ? 'bg-primary border-primary text-white' : 'bg-white border-gray-200 text-gray-400'
                          }`}>
                            {idx < statusStep ? '✓' : idx + 1}
                          </div>
                          {idx < STATUS_STEPS.length - 1 && (
                            <div className={`flex-1 h-1 ${idx < statusStep ? 'bg-primary' : 'bg-gray-200'}`} />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between mt-1">
                      {STATUS_STEPS.map(s => <p key={s} className="text-xs text-gray-400" style={{ flex: 1 }}>{s}</p>)}
                    </div>
                  </div>
                )}

                {/* Expanded details */}
                {expanded === order.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="border-t border-gray-100 p-5 bg-gray-50"
                  >
                    {detail ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-semibold text-dark mb-3">Order Items</h4>
                            <div className="space-y-3">
                              {detail.items?.map(item => (
                                <div key={item.id} className="flex items-center gap-3">
                                  <img src={formatImageUrl(item.image_url, item.name)} alt={item.name}
                                    className="w-12 h-12 rounded-xl object-cover bg-primary-50"
                                    onError={e => {
                                      e.target.onerror = null;
                                      e.target.src = getFallbackImage(item.name || 'Product', 80, 80);
                                    }} />
                                  <div className="flex-1">
                                    <p className="text-sm font-medium text-dark">{item.name}</p>
                                    <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{parseFloat(item.price).toFixed(2)}</p>
                                  </div>
                                  <p className="font-semibold text-primary text-sm">₹{(item.quantity * item.price).toFixed(2)}</p>
                                </div>
                              ))}
                            </div>
                            
                            {/* Summary Breakdown */}
                            <div className="mt-3 pt-3 border-t border-gray-200/60 space-y-1 text-xs">
                              <div className="flex justify-between text-gray-500">
                                <span>Subtotal</span>
                                <span>₹{(detail.items?.reduce((s, it) => s + (it.quantity * parseFloat(it.price || 0)), 0) || 0).toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between text-gray-500">
                                <span>Delivery Charge</span>
                                <span className="font-semibold text-amber-700">
                                  {parseFloat(detail.delivery_charge || 0) > 0 ? `₹${parseFloat(detail.delivery_charge).toFixed(2)}` : 'Charges applicable'}
                                </span>
                              </div>
                              <div className="flex justify-between font-bold text-dark text-sm pt-1 border-t border-gray-200/40">
                                <span>Total Amount</span>
                                <span className="text-primary">₹{parseFloat(detail.total_amount || 0).toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-semibold text-dark mb-3">Delivery Address</h4>
                            <div className="text-sm text-gray-600 space-y-1">
                              <p className="font-medium text-dark">{detail.full_name}</p>
                              <p>{detail.mobile}</p>
                              <p>{[detail.address1, detail.address2, detail.city, detail.district, detail.state, detail.pincode].filter(Boolean).join(', ')}</p>
                              {detail.landmark && <p>Landmark: {detail.landmark}</p>}
                              {detail.notes && <p className="italic text-gray-500">Note: {detail.notes}</p>}
                            </div>
                          </div>
                        </div>

                        {/* Confirmed Order Proof */}
                        {detail.status === 'Confirmed' && detail.proof_image_url && (
                          <div className="p-4 bg-blue-50/75 border border-blue-100 rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-left">
                            <div className="flex-1">
                              <h5 className="font-bold text-blue-800 text-xs uppercase tracking-wider mb-1 flex items-center gap-1">Invoice / Parcel Photo Proof</h5>
                              <p className="text-xs text-blue-600">The administrator has uploaded a confirmation picture for your parcel.</p>
                            </div>
                            <a href={detail.proof_image_url} target="_blank" rel="noopener noreferrer" className="shrink-0 overflow-hidden rounded-xl border border-blue-200 shadow-sm w-28 h-20 bg-white">
                              <img src={detail.proof_image_url} alt="Parcel Photo" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                            </a>
                          </div>
                        )}

                        {/* Packed Order Estimates */}
                        {detail.status === 'Packed' && detail.est_delivery_days && (
                          <div className="p-4 bg-purple-50/75 border border-purple-100 rounded-2xl flex items-center gap-3 text-left">
                            <FiClock className="text-purple-600 shrink-0" size={18} />
                            <div>
                              <span className="text-[10px] bg-purple-100 text-purple-700 font-extrabold uppercase px-2 py-0.5 rounded tracking-wide mr-2">Estimated Arrival</span>
                              <span className="text-xs font-bold text-purple-800">Your package is packed and will reach you in {detail.est_delivery_days}!</span>
                            </div>
                          </div>
                        )}

                        {/* Shipped Order Courier Tracking */}
                        {detail.status === 'Shipped' && (detail.courier_name || detail.tracking_id || detail.delivery_days_left) && (
                          <div className="p-4 bg-indigo-50/75 border border-indigo-100 rounded-2xl space-y-2 text-left">
                            <div className="flex items-center gap-2 text-indigo-800 font-bold text-xs uppercase tracking-wider">
                              <FiTruck size={14} className="animate-bounce" /> Shipping & Tracking Information
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-indigo-700 mt-2">
                              {detail.courier_name && (
                                <div>
                                  <span className="font-semibold text-gray-500 block mb-0.5">Courier Carrier</span>
                                  <span className="font-bold text-dark">{detail.courier_name}</span>
                                </div>
                              )}
                              {detail.tracking_id && (
                                <div>
                                  <span className="font-semibold text-gray-500 block mb-0.5">Tracking Number</span>
                                  <span className="font-mono font-bold text-dark">{detail.tracking_id}</span>
                                </div>
                              )}
                              {detail.delivery_days_left && (
                                <div>
                                  <span className="font-semibold text-gray-500 block mb-0.5">Remaining Delivery Time</span>
                                  <span className="font-bold text-dark">{detail.delivery_days_left} left</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Cancel Order Action */}
                        {(detail.status === 'Pending' || detail.status === 'Confirmed') && (
                          <div className="pt-4 border-t border-gray-200/50 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(order.id)}
                              className="text-xs bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5"
                            >
                              <FiXCircle size={14} /> Cancel Order
                            </button>
                          </div>
                        )}

                        {/* Request Replacement Action */}
                        {detail.status === 'Delivered' && (
                          <div className="pt-4 border-t border-gray-200/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                            <p className="text-xs text-gray-500">
                              Is your item damaged or incorrect? You can request a replacement.
                            </p>
                            <button
                              type="button"
                              onClick={() => handleReplaceOrder(order.id)}
                              className="text-xs bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200 font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shrink-0 self-end"
                            >
                              <FiTruck size={14} /> Request Replacement
                            </button>
                          </div>
                        )}

                        {/* Invoice Button - visible for all non-Cancelled orders */}
                        {detail.status !== 'Cancelled' && (
                          <div className="pt-3 flex justify-start">
                            <button
                              type="button"
                              onClick={() => navigate('/invoice', { state: { order: detail } })}
                              className="text-xs bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5"
                            >
                              🧾 View Invoice
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex justify-center py-4"><div className="spinner" /></div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}


