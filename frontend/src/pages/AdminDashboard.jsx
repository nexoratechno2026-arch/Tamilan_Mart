import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SEO from '../components/SEO';
import { 
  FiBox, 
  FiFolder, 
  FiShoppingBag, 
  FiDollarSign, 
  FiPlus, 
  FiEdit2, 
  FiTrash2, 
  FiCheck, 
  FiX, 
  FiTrendingUp, 
  FiGrid,
  FiSearch,
  FiShield,
  FiTruck
} from 'react-icons/fi';
import { 
  getProducts, 
  getCategories, 
  getAllOrders, 
  addProduct, 
  updateProduct, 
  deleteProduct, 
  addCategory, 
  updateCategory, 
  deleteCategory, 
  updateOrderStatus,
  updateOrderTracking,
  deleteOrder,
  formatImageUrl
} from '../services/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Password gate states
  const [password, setPassword] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(
    sessionStorage.getItem('admin_authorized') === 'true'
  );

  // Tracking states
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [trackingInputs, setTrackingInputs] = useState({
    transaction_id: '',
    delivery_charge: '',
    est_delivery_days: '',
    courier_name: '',
    tracking_id: '',
    delivery_days_left: ''
  });

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'TamilanMartAdmin2026') {
      setIsAuthorized(true);
      sessionStorage.setItem('admin_authorized', 'true');
      toast.success('Admin authorized successfully! 🔑');
    } else {
      toast.error('Incorrect security password.');
    }
  };

  const toggleOrderAdminFields = (order) => {
    if (expandedOrderId === order.id) {
      setExpandedOrderId(null);
    } else {
      setExpandedOrderId(order.id);
      setTrackingInputs({
        transaction_id: order.transaction_id || order.utr_number || '',
        delivery_charge: order.delivery_charge !== undefined && order.delivery_charge !== null ? order.delivery_charge : '',
        est_delivery_days: order.est_delivery_days || '',
        courier_name: order.courier_name || '',
        tracking_id: order.tracking_id || '',
        delivery_days_left: order.delivery_days_left || ''
      });
    }
  };

  const handleSaveOrderTracking = async (orderId) => {
    try {
      const order = orders.find(o => o.id === orderId);
      const itemsSubtotal = (order?.items || []).reduce((s, it) => s + (it.quantity * parseFloat(it.price || 0)), 0) || parseFloat(order?.total_amount || 0);
      const delCharge = parseFloat(trackingInputs.delivery_charge || 0);
      const updatedTotal = itemsSubtotal + delCharge;

      const payload = {
        ...trackingInputs,
        delivery_charge: delCharge,
        total_amount: updatedTotal
      };

      const { data } = await updateOrderTracking(orderId, payload);
      if (data.success) {
        toast.success('Order details & Delivery charges updated! 📦');
        setExpandedOrderId(null);
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...payload } : o));
      } else {
        toast.error('Failed to update tracking details');
      }
    } catch {
      toast.error('Failed to update tracking details');
    }
  };
  
  // Search states
  const [productSearch, setProductSearch] = useState('');
  
  // Modal states
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    category_id: '',
    category_name: '',
    short_description: '',
    description: '',
    ingredients: '',
    health_benefits: '',
    usage_instructions: '',
    weight: '',
    price: '',
    discount_percent: '0',
    stock: '100',
    image_url: '',
    delivery_info: 'Delivered within 5–7 business days.',
    return_policy: 'No returns on opened products.',
    is_featured: 0,
    is_bestseller: 0,
    is_new_arrival: 0,
    is_trending: 0,
    company_name: ''
  });

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({
    name: '',
    slug: '',
    description: '',
    image_url: ''
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes, oRes] = await Promise.all([
        getProducts({ limit: 1000 }), 
        getCategories(), 
        getAllOrders()
      ]);
      setProducts(pRes.data.products || []);
      setCategories(cRes.data.categories || []);
      setOrders(oRes.data.orders || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const cleanMobile = user?.mobile?.replace(/\D/g, '') || '';
    const isAdmin = user?.email === 'homenest082026@gmail.com' || user?.email === 'echoheaven2026@gmail.com' || user?.email === 'jskapil08@gmail.com' || cleanMobile.endsWith('9345121988') || cleanMobile === '9999999999';
    if (isAuthenticated && isAdmin) {
      loadData();
    }
  }, [isAuthenticated, user]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner" />
      </div>
    );
  }

  const cleanMobile = user?.mobile?.replace(/\D/g, '') || '';
  const isAdmin = user?.email === 'homenest082026@gmail.com' || user?.email === 'echoheaven2026@gmail.com' || user?.email === 'jskapil08@gmail.com' || cleanMobile.endsWith('9345121988') || cleanMobile === '9999999999';

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  // Stats Calculations
  const totalProducts = products.length;
  const totalCategories = categories.length;
  const totalOrders = orders.length;
  const totalRevenue = orders
    .filter(o => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);

  // Status Handlers
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const { data } = await updateOrderStatus(orderId, newStatus);
      if (data.success) {
        toast.success(`Order #${orderId} status updated to ${newStatus}`);
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      } else {
        toast.error('Failed to update status');
      }
    } catch {
      toast.error('Failed to update status');
    }
  };
  // Order Delete Handler
  const handleDeleteOrderAdmin = async (orderId) => {
    if (!window.confirm(`Are you sure you want to delete order #${orderId}?`)) return;
    try {
      const { data } = await deleteOrder(orderId);
      if (data.success) {
        toast.success(`Order #${orderId} deleted successfully`);
        setOrders(prev => prev.filter(o => o.id !== orderId));
      } else {
        toast.error(data.message || 'Failed to delete order');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete order');
    }
  };

  // Clear All Orders Handler
  const handleClearAllOrdersAdmin = async () => {
    if (!window.confirm('WARNING: Are you sure you want to delete all order records?')) return;
    try {
      for (const o of orders) {
        await deleteOrder(o.id);
      }
      setOrders([]);
      toast.success('All orders deleted successfully');
    } catch (err) {
      toast.error('Failed to delete all orders');
    }
  };

  // Product Delete Handler
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const { data } = await deleteProduct(id);
      if (data.success) {
        toast.success('Product deleted successfully');
        setProducts(prev => prev.filter(p => p.id !== id));
        // Refresh category counts
        loadData();
      } else {
        toast.error(data.message || 'Failed to delete product');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete product');
    }
  };

  // Category Delete Handler
  const handleDeleteCategory = async (slug) => {
    if (!window.confirm('Are you sure you want to delete this category? All its products will lose their category association.')) return;
    try {
      const { data } = await deleteCategory(slug);
      if (data.success) {
        toast.success('Category deleted successfully');
        setCategories(prev => prev.filter(c => c.slug !== slug));
      } else {
        toast.error(data.message || 'Failed to delete category');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete category');
    }
  };

  // Delete All Products Handler
  const handleClearAllProducts = async () => {
    if (!window.confirm('WARNING: This will permanently delete every product in your database. Are you sure?')) return;
    if (!window.confirm('Are you absolutely sure you want to delete all products? This cannot be undone.')) return;
    
    setLoading(true);
    try {
      let count = 0;
      for (const p of products) {
        const { data } = await deleteProduct(p.id);
        if (data.success) count++;
      }
      toast.success(`Deleted ${count} products successfully! 🌿`);
      setProducts([]);
    } catch (err) {
      toast.error('Failed to delete all products');
    } finally {
      setLoading(false);
    }
  };

  const handleFixProductImages = () => {
    try {
      const rawProds = JSON.parse(localStorage.getItem('tm_products') || '[]');
      const fixedProds = rawProds.map(p => {
        return {
          ...p,
          image_url: formatImageUrl(p.image_url, p.name),
          image_url_2: p.image_url_2 || formatImageUrl('', p.name),
          image_url_3: p.image_url_3 || formatImageUrl('', p.name)
        };
      });
      localStorage.setItem('tm_products', JSON.stringify(fixedProds));
      toast.success('Product pictures successfully updated & matched! 🌿');
      loadData();
    } catch {
      toast.error('Failed to update product images');
    }
  };

  // Open Product Modal
  const openProdModal = (prod = null) => {
    if (prod) {
      let img2 = prod.image_url_2 || '';
      let img3 = prod.image_url_3 || '';
      if (Array.isArray(prod.images)) {
        if (!img2 && prod.images[1]) img2 = typeof prod.images[1] === 'string' ? prod.images[1] : prod.images[1]?.image_url || '';
        if (!img3 && prod.images[2]) img3 = typeof prod.images[2] === 'string' ? prod.images[2] : prod.images[2]?.image_url || '';
      }

      setEditingProd(prod);
      setProdForm({
        name: prod.name || '',
        category_id: prod.category_id || '',
        category_name: prod.category_name || '',
        short_description: prod.short_description || '',
        description: prod.description || '',
        ingredients: prod.ingredients || '',
        health_benefits: prod.health_benefits || '',
        usage_instructions: prod.usage_instructions || '',
        weight: prod.weight || '',
        price: prod.price || '',
        discount_percent: String(prod.discount_percent || '0'),
        stock: String(prod.stock || '100'),
        image_url: prod.image_url || '',
        image_url_2: img2,
        image_url_3: img3,
        delivery_info: prod.delivery_info || 'Delivered within 5–7 business days.',
        return_policy: prod.return_policy || 'No returns on opened products.',
        is_featured: prod.is_featured || 0,
        is_bestseller: prod.is_bestseller || 0,
        is_new_arrival: prod.is_new_arrival || 0,
        is_trending: prod.is_trending || 0,
        company_name: prod.company_name || ''
      });
    } else {
      setEditingProd(null);
      setProdForm({
        name: '',
        category_id: categories[0]?.id || '',
        category_name: categories[0]?.name || '',
        short_description: '',
        description: '',
        ingredients: '',
        health_benefits: '',
        usage_instructions: '',
        weight: '',
        price: '',
        discount_percent: '0',
        stock: '100',
        image_url: '',
        image_url_2: '',
        image_url_3: '',
        delivery_info: 'Delivered within 5–7 business days.',
        return_policy: 'No returns on opened products.',
        is_featured: 0,
        is_bestseller: 0,
        is_new_arrival: 0,
        is_trending: 0,
        company_name: ''
      });
    }
    setProdModalOpen(true);
  };

  // Open Category Modal
  const openCatModal = (cat = null) => {
    if (cat) {
      setEditingCat(cat);
      setCatForm({
        name: cat.name || '',
        slug: cat.slug || '',
        description: cat.description || '',
        image_url: cat.image_url || ''
      });
    } else {
      setEditingCat(null);
      setCatForm({
        name: '',
        slug: '',
        description: '',
        image_url: ''
      });
    }
    setCatModalOpen(true);
  };

  // Submit Product Form
  const handleProdSubmit = async (e) => {
    e.preventDefault();
    if (!prodForm.name || !prodForm.price || !prodForm.image_url) {
      toast.error('Please fill required fields (Name, Price, Image URL)');
      return;
    }

    const selectedCat = categories.find(c => String(c.id) === String(prodForm.category_id));
    const mainImg = formatImageUrl(prodForm.image_url, prodForm.name);
    const img2 = prodForm.image_url_2 ? formatImageUrl(prodForm.image_url_2, prodForm.name) : '';
    const img3 = prodForm.image_url_3 ? formatImageUrl(prodForm.image_url_3, prodForm.name) : '';
    const imagesArr = [mainImg, img2, img3].filter(Boolean);

    const finalPayload = {
      ...prodForm,
      image_url: mainImg,
      image_url_2: img2,
      image_url_3: img3,
      images: imagesArr,
      category_name: selectedCat ? selectedCat.name : prodForm.category_name,
      category_slug: selectedCat ? selectedCat.slug : '',
      price: parseFloat(prodForm.price),
      discount_percent: parseInt(prodForm.discount_percent),
      stock: parseInt(prodForm.stock),
      is_featured: parseInt(prodForm.is_featured),
      is_bestseller: parseInt(prodForm.is_bestseller),
      is_new_arrival: parseInt(prodForm.is_new_arrival),
      is_trending: parseInt(prodForm.is_trending)
    };

    try {
      if (editingProd) {
        const { data } = await updateProduct(editingProd.id, finalPayload);
        if (data.success) {
          toast.success('Product updated successfully! 🌿');
          setProdModalOpen(false);
          loadData();
        } else {
          toast.error(data.message || 'Failed to update product');
        }
      } else {
        const { data } = await addProduct(finalPayload);
        if (data.success) {
          toast.success('Product added successfully! 🌿');
          setProdModalOpen(false);
          loadData();
        } else {
          toast.error(data.message || 'Failed to add product');
        }
      }
    } catch (err) {
      toast.error('An error occurred while saving the product');
    }
  };

  // Submit Category Form
  const handleCatSubmit = async (e) => {
    e.preventDefault();
    if (!catForm.name || !catForm.slug) {
      toast.error('Please fill required fields (Name, Slug)');
      return;
    }

    const catPayload = {
      ...catForm,
      image_url: formatImageUrl(catForm.image_url)
    };

    try {
      if (editingCat) {
        const { data } = await updateCategory(editingCat.slug, catPayload);
        if (data.success) {
          toast.success('Category updated successfully!');
          setCatModalOpen(false);
          loadData();
        } else {
          toast.error(data.message || 'Failed to update category');
        }
      } else {
        const { data } = await addCategory(catPayload);
        if (data.success) {
          toast.success('Category created successfully!');
          setCatModalOpen(false);
          loadData();
        } else {
          toast.error(data.message || 'Failed to create category');
        }
      }
    } catch {
      toast.error('An error occurred while saving the category');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
    p.category_name.toLowerCase().includes(productSearch.toLowerCase()) ||
    (p.company_name && p.company_name.toLowerCase().includes(productSearch.toLowerCase()))
  );

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F8FFF4] flex items-center justify-center section-padding">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="card max-w-md w-full p-8 border border-gray-100 shadow-xl bg-white text-center"
        >
          <div className="w-16 h-16 bg-primary-50 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <FiShield size={32} />
          </div>
          <h2 className="text-2xl font-black text-dark mb-2">Admin Authorization</h2>
          <p className="text-gray-500 text-sm mb-6">Please enter the security password to access the Home Nest management console.</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Security Password"
              className="input-field py-3 text-center tracking-widest text-lg font-bold"
              required
            />
            <button type="submit" className="w-full btn-accent py-3 font-bold text-base rounded-xl shadow">
              Authorize Login
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  const replacementOrdersCount = orders.filter(o => o.status === 'Replacement Requested').length;

  return (
    <div className="section-padding py-10 min-h-[90vh]">
      <SEO title="Admin Dashboard – Home Nest" noindex={true} />
      
      {/* Title */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-dark tracking-tight">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Manage products, categories, sales, and order dispatches.</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'products' && (
            <>
              <button 
                onClick={handleFixProductImages}
                className="btn-secondary px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 text-sm shadow-sm border border-gray-300"
              >
                Sync Images 🔄
              </button>
              <button 
                onClick={() => openProdModal()}
                className="btn-accent px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 text-sm shadow-sm"
              >
                <FiPlus /> Add Product
              </button>
            </>
          )}
          {activeTab === 'categories' && (
            <button 
              onClick={() => openCatModal()}
              className="btn-accent px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 text-sm shadow-sm"
            >
              <FiPlus /> Add Category
            </button>
          )}
        </div>
      </div>

      {/* Replacement Alerts Notification banner */}
      {!loading && replacementOrdersCount > 0 && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-2xl flex items-center justify-between text-left shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 text-orange-700 rounded-xl flex items-center justify-center shrink-0">
              <FiTruck size={20} className="animate-bounce text-orange-600" />
            </div>
            <div>
              <h4 className="font-bold text-orange-900 text-sm">Action Required: Replacement Requests Received</h4>
              <p className="text-xs text-orange-600">There are {replacementOrdersCount} pending customer request(s) for product replacements.</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setActiveTab('orders')}
            className="text-xs bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-2 rounded-xl transition-all shadow-sm shrink-0"
          >
            Manage Requests
          </button>
        </div>
      )}

      {/* Tabs Row */}
      <div className="flex border-b border-gray-200 gap-6 mb-8 overflow-x-auto">
        {[
          { id: 'dashboard',  label: 'Overview',   icon: <FiGrid size={16} /> },
          { id: 'products',   label: 'Products',   icon: <FiBox size={16} /> },
          { id: 'categories', label: 'Categories', icon: <FiFolder size={16} /> },
          { id: 'orders',     label: 'Orders',     icon: <FiShoppingBag size={16} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 pb-4 px-2 font-bold text-sm border-b-2 transition-all shrink-0 ${
              activeTab === tab.id 
                ? 'border-primary text-primary' 
                : 'border-transparent text-gray-500 hover:text-primary'
            }`}
          >
            {tab.icon} {tab.label}
            {tab.id === 'orders' && replacementOrdersCount > 0 && (
              <span className="bg-red-100 text-red-700 font-extrabold px-2 py-0.5 rounded-full shrink-0 animate-pulse text-[10px]">
                {replacementOrdersCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-40">
          <div className="spinner" />
        </div>
      ) : (
        <div>
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Grid cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, color: 'bg-emerald-500', text: 'text-emerald-500', icon: <FiDollarSign size={20} /> },
                  { label: 'Total Orders', value: totalOrders, color: 'bg-blue-500', text: 'text-blue-500', icon: <FiShoppingBag size={20} /> },
                  { label: 'Products Active', value: totalProducts, color: 'bg-amber-500', text: 'text-amber-500', icon: <FiBox size={20} /> },
                  { label: 'Categories', value: totalCategories, color: 'bg-indigo-500', text: 'text-indigo-500', icon: <FiFolder size={20} /> }
                ].map((card, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ delay: i * 0.05 }}
                    key={card.label} 
                    className="card p-6 border border-gray-100 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">{card.label}</p>
                      <h3 className="text-2xl font-black text-dark">{card.value}</h3>
                    </div>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gray-50 ${card.text}`}>
                      {card.icon}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Order Status Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="card p-6 border border-gray-100 lg:col-span-2">
                  <h3 className="font-extrabold text-dark text-lg mb-6 flex items-center gap-2">
                    <FiTrendingUp className="text-primary" /> Recent Orders Overview
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-500">
                      <thead className="bg-gray-50 text-dark uppercase text-[10px] tracking-wider font-extrabold border-b border-gray-100">
                        <tr>
                          <th className="px-4 py-3">Order ID</th>
                          <th className="px-4 py-3">Customer</th>
                          <th className="px-4 py-3">Total Amount</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {orders.slice(0, 5).map(o => (
                          <tr key={o.id} className="hover:bg-gray-50/50">
                            <td className="px-4 py-3 font-bold text-dark">#{o.id}</td>
                            <td className="px-4 py-3 text-xs">{o.full_name}</td>
                            <td className="px-4 py-3 font-semibold text-primary">₹{Math.round(o.total_amount)}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                o.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                                o.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                o.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                                o.status === 'Replacement Requested' ? 'bg-orange-100 text-orange-700' :
                                'bg-amber-100 text-amber-700'
                              }`}>
                                {o.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="card p-6 border border-gray-100">
                  <h3 className="font-extrabold text-dark text-lg mb-6">Categories Density</h3>
                  <div className="space-y-4">
                    {categories.slice(0, 5).map(cat => {
                      const percentage = Math.min(100, Math.max(10, (cat.product_count / Math.max(1, totalProducts)) * 100));
                      return (
                        <div key={cat.slug}>
                          <div className="flex justify-between text-xs font-bold mb-1.5 text-gray-700">
                            <span>{cat.name}</span>
                            <span>{cat.product_count} products</span>
                          </div>
                          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-primary h-full rounded-full" style={{ width: `${percentage}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* Search Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="relative max-w-sm flex-1">
                  <input 
                    type="text" 
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    placeholder="Search products table..."
                    className="input-field pl-10 text-sm"
                  />
                  <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                </div>
                <button
                  type="button"
                  onClick={handleClearAllProducts}
                  className="px-4 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-xl font-bold text-xs transition-all tracking-wide shadow-sm"
                >
                  ⚠️ Clear All Products
                </button>
              </div>

              {/* Table */}
              {/* Desktop Table View */}
              <div className="hidden md:block card border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-gray-500">
                    <thead className="bg-gray-50 text-dark uppercase text-[10px] tracking-wider font-extrabold border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4">Image</th>
                        <th className="px-6 py-4">Product Name</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Weight</th>
                        <th className="px-6 py-4">Price (M.R.P)</th>
                        <th className="px-6 py-4">Discount</th>
                        <th className="px-6 py-4">Stock</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredProducts.map(p => (
                        <tr key={p.id} className="hover:bg-gray-50/50">
                          <td className="px-6 py-4">
                            <img src={p.image_url} alt={p.name} className="w-12 h-12 rounded-lg object-cover border border-gray-200" />
                          </td>
                          <td className="px-6 py-4 text-left">
                            <p className="font-bold text-dark">{p.name}</p>
                            <p className="text-xs text-gray-400 line-clamp-1">{p.short_description}</p>
                            {p.company_name && (
                              <span className="inline-block mt-1 text-[9px] bg-emerald-50 text-emerald-700 font-extrabold uppercase px-1.5 py-0.5 rounded border border-emerald-100 tracking-wider">
                                {p.company_name}
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-xs font-semibold text-gray-600">{p.category_name}</td>
                          <td className="px-6 py-4 text-xs font-semibold">{p.weight}</td>
                          <td className="px-6 py-4 text-xs font-bold text-dark">₹{p.price}</td>
                          <td className="px-6 py-4 text-xs text-red-500 font-bold">{p.discount_percent}%</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.stock <= 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                              {p.stock} units
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex justify-center items-center gap-3">
                              <button 
                                onClick={() => openProdModal(p)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                title="Edit Product"
                              >
                                <FiEdit2 size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                title="Delete Product"
                              >
                                <FiTrash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card List View */}
              <div className="grid grid-cols-1 gap-4 md:hidden">
                {filteredProducts.map(p => (
                  <div key={p.id} className="card p-4 border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image_url} alt={p.name} className="w-16 h-16 rounded-xl object-cover border border-gray-200" />
                      <div className="flex-1 text-left">
                        <p className="font-bold text-dark text-sm">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.category_name}</p>
                        {p.company_name && (
                          <span className="inline-block mt-1 text-[9px] bg-emerald-50 text-emerald-700 font-extrabold uppercase px-1.5 py-0.5 rounded border border-emerald-100">
                            {p.company_name}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 py-2 border-t border-b border-gray-50 text-center text-xs">
                      <div>
                        <span className="text-gray-400 block mb-0.5">Weight</span>
                        <span className="font-semibold text-dark">{p.weight}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block mb-0.5">Price</span>
                        <span className="font-bold text-dark">₹{p.price}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block mb-0.5">Stock</span>
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${p.stock <= 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {p.stock}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => openProdModal(p)}
                        className="px-3 py-1.5 text-blue-600 hover:bg-blue-50 border border-blue-100 rounded-xl transition-all text-xs font-bold flex items-center gap-1.5"
                      >
                        <FiEdit2 size={14} /> Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(p.id)}
                        className="px-3 py-1.5 text-red-600 hover:bg-red-50 border border-red-100 rounded-xl transition-all text-xs font-bold flex items-center gap-1.5"
                      >
                        <FiTrash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              {/* Desktop Table View */}
              <div className="hidden md:block card border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-gray-500">
                    <thead className="bg-gray-50 text-dark uppercase text-[10px] tracking-wider font-extrabold border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4">Banner</th>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Slug</th>
                        <th className="px-6 py-4">Description</th>
                        <th className="px-6 py-4">Product Count</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {categories.map(c => (
                        <tr key={c.id} className="hover:bg-gray-50/50">
                          <td className="px-6 py-4">
                            <img src={c.image_url} alt={c.name} className="w-14 h-10 rounded object-cover border" />
                          </td>
                          <td className="px-6 py-4 font-bold text-dark">{c.name}</td>
                          <td className="px-6 py-4 text-xs font-mono text-gray-500">{c.slug}</td>
                          <td className="px-6 py-4 text-xs max-w-xs truncate">{c.description}</td>
                          <td className="px-6 py-4 text-xs font-bold text-primary">{c.product_count || 0}</td>
                          <td className="px-6 py-4">
                            <div className="flex justify-center items-center gap-3">
                              <button 
                                onClick={() => openCatModal(c)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                title="Edit Category"
                              >
                                <FiEdit2 size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeleteCategory(c.slug)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                title="Delete Category"
                              >
                                <FiTrash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card List View */}
              <div className="grid grid-cols-1 gap-4 md:hidden">
                {categories.map(c => (
                  <div key={c.id} className="card p-4 border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <img src={c.image_url} alt={c.name} className="w-16 h-12 rounded object-cover border" />
                      <div className="flex-1 text-left">
                        <p className="font-bold text-dark text-sm">{c.name}</p>
                        <p className="text-xs font-mono text-gray-500">{c.slug}</p>
                      </div>
                    </div>
                    {c.description && (
                      <p className="text-xs text-gray-500 leading-relaxed border-t border-gray-50 pt-2 text-left">{c.description}</p>
                    )}
                    <div className="flex items-center justify-between border-t border-gray-50 pt-2 text-xs">
                      <div>
                        <span className="text-gray-400">Products: </span>
                        <span className="font-bold text-primary">{c.product_count || 0}</span>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => openCatModal(c)}
                          className="px-3 py-1.5 text-blue-600 hover:bg-blue-50 border border-blue-100 rounded-xl transition-all text-xs font-bold flex items-center gap-1.5"
                        >
                          <FiEdit2 size={14} /> Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteCategory(c.slug)}
                          className="px-3 py-1.5 text-red-600 hover:bg-red-50 border border-red-100 rounded-xl transition-all text-xs font-bold flex items-center gap-1.5"
                        >
                          <FiTrash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {orders.length > 0 && (
                <div className="flex justify-end">
                  <button
                    onClick={handleClearAllOrdersAdmin}
                    className="text-xs bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5"
                  >
                    <FiTrash2 size={13} /> Clear All Orders
                  </button>
                </div>
              )}
              {/* Desktop Table View */}
              <div className="hidden md:block card border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-gray-500">
                    <thead className="bg-gray-50 text-dark uppercase text-[10px] tracking-wider font-extrabold border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4">Order ID</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Customer Name</th>
                        <th className="px-6 py-4">Address Details</th>
                        <th className="px-6 py-4">Items Ordered</th>
                        <th className="px-6 py-4">Total Amount</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {orders.map(o => {
                        const isExpanded = expandedOrderId === o.id;
                        return (
                          <tr key={o.id} className="hover:bg-gray-50/50">
                            <td className="px-6 py-4 font-bold text-dark">#{o.id}</td>
                            <td className="px-6 py-4 text-xs text-gray-400">
                              {new Date(o.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-bold text-dark text-xs">{o.full_name}</p>
                              <p className="text-gray-400 text-[10px]">{o.mobile}</p>
                            </td>
                            <td className="px-6 py-4 text-[10px] max-w-xs leading-relaxed">
                              {o.address1}, {o.address2 && `${o.address2}, `} {o.city}, {o.district}, {o.state} - {o.pincode}
                            </td>
                            <td className="px-6 py-4 text-xs">
                              <ul className="list-disc pl-4 space-y-0.5">
                                {o.items?.map((item, i) => (
                                  <li key={i} className="text-gray-600 text-[11px]">
                                    {item.name} <span className="font-bold text-dark">x{item.quantity}</span>
                                  </li>
                                ))}
                              </ul>
                            </td>
                            <td className="px-6 py-4 font-bold text-primary">₹{Math.round(o.total_amount)}</td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-1.5 items-start">
                                <select
                                  value={o.status}
                                  onChange={(e) => handleStatusChange(o.id, e.target.value)}
                                  className={`text-xs px-2.5 py-1.5 rounded-lg border font-bold outline-none cursor-pointer ${
                                    o.status === 'Delivered' ? 'bg-green-50 text-green-700 border-green-200' :
                                    o.status === 'Cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
                                    o.status === 'Shipped' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                    o.status === 'Replacement Requested' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                    'bg-amber-50 text-amber-700 border-amber-200'
                                  }`}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Confirmed">Confirmed</option>
                                  <option value="Packed">Packed</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancelled">Cancelled</option>
                                  <option value="Replacement Requested">Replacement Requested</option>
                                </select>
                                {o.status !== 'Cancelled' && (
                                  <button
                                    type="button"
                                    onClick={() => toggleOrderAdminFields(o)}
                                    className="text-[10px] text-primary hover:bg-primary-50 px-2 py-1 rounded-lg border border-primary/20 font-bold transition-all"
                                  >
                                    {isExpanded ? '▲ Hide Details' : '✏️ Edit Charges / Logistics'}
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <div className="flex justify-center items-center gap-2">
                                <button
                                  onClick={() => navigate('/invoice', { state: { order: o } })}
                                  title="View Invoice"
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-xl transition-all text-xs font-bold"
                                >
                                  🧾
                                </button>
                                <button
                                  onClick={() => handleDeleteOrderAdmin(o.id)}
                                  title="Delete Order"
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                >
                                  <FiTrash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {orders.map(o => {
                        const isExpanded = expandedOrderId === o.id;
                        if (!isExpanded) return null;
                        return (
                          <tr key={`expanded-${o.id}`} className="bg-gray-50/70 border-b border-gray-100">
                            <td colSpan="7" className="px-8 py-5">
                              <div className="max-w-md space-y-4 text-left">
                                <h4 className="font-bold text-dark text-xs uppercase tracking-wider flex items-center gap-1.5 text-primary">
                                  <FiTruck /> Order Charges &amp; Logistics Details (Status: {o.status})
                                </h4>
                                
                                <div>
                                  <label className="block text-[10px] font-bold text-gray-500 mb-1">Delivery Charge (₹)</label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={trackingInputs.delivery_charge}
                                    onChange={e => setTrackingInputs({ ...trackingInputs, delivery_charge: e.target.value })}
                                    placeholder="e.g. 60"
                                    className="input-field py-2 text-xs"
                                  />
                                  <p className="text-[10px] text-gray-400 mt-1">Updates grand total &amp; reflects on user order page and invoice.</p>
                                </div>
                                
                                <div>
                                  <label className="block text-[10px] font-bold text-gray-500 mb-1">Transaction ID / UTR Number</label>
                                  <input
                                    type="text"
                                    value={trackingInputs.transaction_id}
                                    onChange={e => setTrackingInputs({ ...trackingInputs, transaction_id: e.target.value })}
                                    placeholder="e.g. UTR9910238491"
                                    className="input-field py-2 text-xs"
                                  />
                                  <p className="text-[10px] text-gray-400 mt-1">Saves Transaction/UTR ID directly onto customer invoice.</p>
                                </div>

                                {o.status === 'Packed' && (
                                  <div>
                                    <label className="block text-[10px] font-bold text-gray-500 mb-1">Estimated Days to Arrive</label>
                                    <input
                                      type="text"
                                      value={trackingInputs.est_delivery_days}
                                      onChange={e => setTrackingInputs({ ...trackingInputs, est_delivery_days: e.target.value })}
                                      placeholder="e.g. 3 to 5 business days"
                                      className="input-field py-2 text-xs"
                                    />
                                    <p className="text-[10px] text-gray-400 mt-1">This will show to the user as estimated delivery time on their orders tab.</p>
                                  </div>
                                )}

                                {o.status === 'Shipped' && (
                                  <div className="space-y-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block text-[10px] font-bold text-gray-500 mb-1">Courier Service Name</label>
                                        <input
                                          type="text"
                                          value={trackingInputs.courier_name}
                                          onChange={e => setTrackingInputs({ ...trackingInputs, courier_name: e.target.value })}
                                          placeholder="e.g. Delhivery"
                                          className="input-field py-2 text-xs"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold text-gray-500 mb-1">Tracking ID</label>
                                        <input
                                          type="text"
                                          value={trackingInputs.tracking_id}
                                          onChange={e => setTrackingInputs({ ...trackingInputs, tracking_id: e.target.value })}
                                          placeholder="e.g. TRK9910238"
                                          className="input-field py-2 text-xs"
                                        />
                                      </div>
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-bold text-gray-500 mb-1">Days to Deliver (Remaining)</label>
                                      <input
                                        type="text"
                                        value={trackingInputs.delivery_days_left}
                                        onChange={e => setTrackingInputs({ ...trackingInputs, delivery_days_left: e.target.value })}
                                        placeholder="e.g. 2 days"
                                        className="input-field py-2 text-xs"
                                      />
                                      <p className="text-[10px] text-gray-400 mt-1">Indicates the days remaining for package delivery.</p>
                                    </div>
                                  </div>
                                )}

                                <div className="flex gap-2 pt-2">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveOrderTracking(o.id)}
                                    className="bg-primary hover:bg-primary-600 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors shadow-sm"
                                  >
                                    Save Details
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setExpandedOrderId(null)}
                                    className="border border-gray-200 hover:bg-gray-100 text-gray-600 font-semibold text-xs px-3.5 py-2 rounded-xl transition-colors"
                                  >
                                    Close
                                  </button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card List View */}
              <div className="grid grid-cols-1 gap-4 md:hidden">
                {orders.map(o => {
                  const isExpanded = expandedOrderId === o.id;
                  return (
                    <div key={o.id} className="card p-4 border border-gray-100 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-dark">Order #{o.id}</span>
                        <span className="text-xs text-gray-400">
                          {new Date(o.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </span>
                      </div>
                      
                      <div className="border-t border-gray-50 pt-2 text-xs text-left">
                        <p className="font-semibold text-gray-400 mb-0.5">Customer</p>
                        <p className="font-bold text-dark">{o.full_name}</p>
                        <p className="text-gray-500">{o.mobile}</p>
                      </div>

                      <div className="text-xs text-left">
                        <p className="font-semibold text-gray-400 mb-0.5">Address</p>
                        <p className="text-gray-600 leading-relaxed">
                          {[o.address1, o.address2, o.city, o.district, o.state, o.pincode].filter(Boolean).join(', ')}
                        </p>
                      </div>

                      <div className="text-xs text-left">
                        <p className="font-semibold text-gray-400 mb-1">Items</p>
                        <ul className="list-disc pl-4 space-y-0.5">
                          {o.items?.map((item, i) => (
                            <li key={i} className="text-gray-600">
                              {item.name} <span className="font-bold text-dark">x{item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex justify-between items-center border-t border-gray-50 pt-2">
                        <div className="text-left">
                          <span className="text-gray-400 text-xs block">Total Amount</span>
                          <span className="font-bold text-primary text-base">₹{Math.round(o.total_amount)}</span>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <select
                            value={o.status}
                            onChange={(e) => handleStatusChange(o.id, e.target.value)}
                            className={`text-xs px-2 py-1 rounded-lg border font-bold outline-none cursor-pointer ${
                              o.status === 'Delivered' ? 'bg-green-50 text-green-700 border-green-200' :
                              o.status === 'Cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
                              o.status === 'Shipped' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                              o.status === 'Replacement Requested' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                              'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Packed">Packed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                            <option value="Replacement Requested">Replacement Requested</option>
                          </select>
                          {o.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => toggleOrderAdminFields(o)}
                              className="text-[10px] text-primary hover:bg-primary-50 px-2 py-1 rounded-lg border border-primary/20 font-bold transition-all mt-1"
                            >
                              {isExpanded ? '▲ Hide Details' : '✏️ Edit Charges / Logistics'}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expanded Logistics Form in Mobile view */}
                      {isExpanded && (
                        <div className="mt-2 p-3 bg-gray-50 border border-gray-100 rounded-xl space-y-3 text-left">
                          <h4 className="font-bold text-dark text-xs uppercase tracking-wider flex items-center gap-1.5 text-primary">
                            <FiTruck /> Order Charges &amp; Logistics Details
                          </h4>

                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 mb-1">Delivery Charge (₹)</label>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={trackingInputs.delivery_charge}
                              onChange={e => setTrackingInputs({ ...trackingInputs, delivery_charge: e.target.value })}
                              placeholder="e.g. 60"
                              className="input-field py-2 text-xs"
                            />
                            <p className="text-[10px] text-gray-400 mt-1">Updates grand total &amp; reflects on user order page and invoice.</p>
                          </div>
                          
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 mb-1">Transaction ID / UTR Number</label>
                            <input
                              type="text"
                              value={trackingInputs.transaction_id}
                              onChange={e => setTrackingInputs({ ...trackingInputs, transaction_id: e.target.value })}
                              placeholder="e.g. UTR9910238491"
                              className="input-field py-2 text-xs"
                            />
                            <p className="text-[10px] text-gray-400 mt-1">Saves Transaction/UTR ID directly onto customer invoice.</p>
                          </div>

                          {o.status === 'Packed' && (
                            <div>
                              <label className="block text-[9px] font-bold text-gray-500 mb-1">Estimated Days to Arrive</label>
                              <input
                                type="text"
                                value={trackingInputs.est_delivery_days}
                                onChange={e => setTrackingInputs({ ...trackingInputs, est_delivery_days: e.target.value })}
                                placeholder="e.g. 3-5 days"
                                className="input-field py-1.5 text-xs"
                              />
                            </div>
                          )}

                          {o.status === 'Shipped' && (
                            <div className="space-y-2">
                              <input
                                type="text"
                                value={trackingInputs.courier_name}
                                onChange={e => setTrackingInputs({ ...trackingInputs, courier_name: e.target.value })}
                                placeholder="Courier Service Name"
                                className="input-field py-1.5 text-xs"
                              />
                              <input
                                type="text"
                                value={trackingInputs.tracking_id}
                                onChange={e => setTrackingInputs({ ...trackingInputs, tracking_id: e.target.value })}
                                placeholder="Tracking ID"
                                className="input-field py-1.5 text-xs"
                              />
                              <input
                                type="text"
                                value={trackingInputs.delivery_days_left}
                                onChange={e => setTrackingInputs({ ...trackingInputs, delivery_days_left: e.target.value })}
                                placeholder="Days Remaining"
                                className="input-field py-1.5 text-xs"
                              />
                            </div>
                          )}

                          <div className="flex gap-2 pt-1.5">
                            <button
                              type="button"
                              onClick={() => handleSaveOrderTracking(o.id)}
                              className="bg-primary hover:bg-primary-600 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg transition-colors shadow-sm"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedOrderId(null)}
                              className="border border-gray-200 hover:bg-gray-100 text-gray-600 font-semibold text-[10px] px-3 py-1.5 rounded-lg transition-colors"
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      )}

      {/* ===== MODAL: PRODUCT SAVE FORM ===== */}
      <AnimatePresence>
        {prodModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/60 backdrop-blur-sm overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }} 
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl p-6 relative border border-gray-100"
            >
              <button 
                onClick={() => setProdModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-all"
              >
                <FiX size={18} />
              </button>
              
              <h2 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
                <FiBox className="text-primary" /> {editingProd ? 'Edit Product' : 'Add New Product'}
              </h2>

              <form onSubmit={handleProdSubmit} className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Product Name *</label>
                    <input 
                      type="text" 
                      value={prodForm.name} 
                      onChange={e => setProdForm({ ...prodForm, name: e.target.value })}
                      placeholder="e.g. Pure Wild Honey"
                      className="input-field py-2.5" 
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Category *</label>
                    <select 
                      value={prodForm.category_id} 
                      onChange={e => setProdForm({ ...prodForm, category_id: e.target.value })}
                      className="input-field py-2.5 cursor-pointer font-medium"
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Price (M.R.P in ₹) *</label>
                    <input 
                      type="number" 
                      value={prodForm.price} 
                      onChange={e => setProdForm({ ...prodForm, price: e.target.value })}
                      placeholder="e.g. 250"
                      className="input-field py-2.5" 
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Discount %</label>
                    <input 
                      type="number" 
                      value={prodForm.discount_percent} 
                      onChange={e => setProdForm({ ...prodForm, discount_percent: e.target.value })}
                      placeholder="e.g. 15"
                      className="input-field py-2.5" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Weight / Volume *</label>
                    <input 
                      type="text" 
                      value={prodForm.weight} 
                      onChange={e => setProdForm({ ...prodForm, weight: e.target.value })}
                      placeholder="e.g. 250g or 500ml"
                      className="input-field py-2.5" 
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Stock Units</label>
                    <input 
                      type="number" 
                      value={prodForm.stock} 
                      onChange={e => setProdForm({ ...prodForm, stock: e.target.value })}
                      className="input-field py-2.5" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Company Name</label>
                    <input 
                      type="text" 
                      value={prodForm.company_name} 
                      onChange={e => setProdForm({ ...prodForm, company_name: e.target.value })}
                      placeholder="e.g. Home Nest"
                      className="input-field py-2.5" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Main Image URL *</label>
                    <input 
                      type="url" 
                      value={prodForm.image_url} 
                      onChange={e => setProdForm({ ...prodForm, image_url: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="input-field py-2.5" 
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Image 2 URL (Optional)</label>
                    <input 
                      type="url" 
                      value={prodForm.image_url_2} 
                      onChange={e => setProdForm({ ...prodForm, image_url_2: e.target.value })}
                      placeholder="2nd product picture URL"
                      className="input-field py-2.5" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Image 3 URL (Optional)</label>
                    <input 
                      type="url" 
                      value={prodForm.image_url_3} 
                      onChange={e => setProdForm({ ...prodForm, image_url_3: e.target.value })}
                      placeholder="3rd product picture URL"
                      className="input-field py-2.5" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Short Tagline Description</label>
                  <input 
                    type="text" 
                    value={prodForm.short_description} 
                    onChange={e => setProdForm({ ...prodForm, short_description: e.target.value })}
                    placeholder="A brief tagline shown on cards"
                    className="input-field py-2.5" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Detailed Description</label>
                  <textarea 
                    value={prodForm.description} 
                    onChange={e => setProdForm({ ...prodForm, description: e.target.value })}
                    placeholder="Deep details about source, recipe, etc."
                    className="input-field py-2 px-3 h-20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Ingredients (comma-separated)</label>
                    <input 
                      type="text" 
                      value={prodForm.ingredients} 
                      onChange={e => setProdForm({ ...prodForm, ingredients: e.target.value })}
                      placeholder="raw mango, salt, spices..."
                      className="input-field py-2.5" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Usage / Preparation Instructions</label>
                    <input 
                      type="text" 
                      value={prodForm.usage_instructions} 
                      onChange={e => setProdForm({ ...prodForm, usage_instructions: e.target.value })}
                      placeholder="Serve warm, refrigerate after opening..."
                      className="input-field py-2.5" 
                    />
                  </div>
                </div>

                {/* Checkbox placements */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2 border-t border-b border-gray-100">
                  {[
                    { key: 'is_featured', label: 'Featured Product' },
                    { key: 'is_bestseller', label: 'Bestseller' },
                    { key: 'is_new_arrival', label: 'New Arrival' },
                    { key: 'is_trending', label: 'Trending Item' }
                  ].map(chk => (
                    <label key={chk.key} className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-600 select-none">
                      <input 
                        type="checkbox" 
                        checked={prodForm[chk.key] === 1}
                        onChange={e => setProdForm({ ...prodForm, [chk.key]: e.target.checked ? 1 : 0 })}
                        className="w-4 h-4 accent-primary rounded cursor-pointer"
                      />
                      {chk.label}
                    </label>
                  ))}
                </div>

                <div className="flex gap-3 justify-end pt-4">
                  <button 
                    type="button" 
                    onClick={() => setProdModalOpen(false)}
                    className="border border-gray-200 hover:bg-gray-50 font-bold px-5 py-2.5 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-accent px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow"
                  >
                    <FiCheck /> Save Product
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===== MODAL: CATEGORY SAVE FORM ===== */}
      <AnimatePresence>
        {catModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/60 backdrop-blur-sm overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }} 
              className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 relative border border-gray-100"
            >
              <button 
                onClick={() => setCatModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-all"
              >
                <FiX size={18} />
              </button>

              <h2 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
                <FiFolder className="text-primary" /> {editingCat ? 'Edit Category' : 'Create Category'}
              </h2>

              <form onSubmit={handleCatSubmit} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Category Name *</label>
                  <input 
                    type="text" 
                    value={catForm.name} 
                    onChange={e => {
                      const slugStr = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                      setCatForm({ ...catForm, name: e.target.value, slug: slugStr });
                    }}
                    placeholder="e.g. Homemade Sweets"
                    className="input-field py-2.5" 
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Slug URL *</label>
                  <input 
                    type="text" 
                    value={catForm.slug} 
                    onChange={e => setCatForm({ ...catForm, slug: e.target.value })}
                    placeholder="e.g. homemade-sweets"
                    className="input-field py-2.5 font-mono" 
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Image Banner URL *</label>
                  <input 
                    type="url" 
                    value={catForm.image_url} 
                    onChange={e => setCatForm({ ...catForm, image_url: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="input-field py-2.5" 
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
                  <textarea 
                    value={catForm.description} 
                    onChange={e => setCatForm({ ...catForm, description: e.target.value })}
                    placeholder="Brief overview of products in this category"
                    className="input-field py-2 px-3 h-20"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-4">
                  <button 
                    type="button" 
                    onClick={() => setCatModalOpen(false)}
                    className="border border-gray-200 hover:bg-gray-50 font-bold px-5 py-2.5 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-accent px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow"
                  >
                    <FiCheck /> Save Category
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
