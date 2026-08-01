import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiShoppingCart, FiHeart, FiUser, FiSearch, FiMenu, FiX,
  FiPackage, FiLogOut, FiChevronDown, FiGrid
} from 'react-icons/fi';
import { GiSolidLeaf } from 'react-icons/gi';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { searchProducts } from '../services/api';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { wishlist } = useWishlist();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen]         = useState(false);
  const [searchOpen, setSearchOpen]     = useState(false);
  const [profileOpen, setProfileOpen]   = useState(false);
  const [searchQuery, setSearchQuery]   = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [scrolled, setScrolled]         = useState(false);
  const searchRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); setProfileOpen(false); }, [location]);

  // Debounced search
  useEffect(() => {
    if (searchQuery.length < 2) { setSearchResults([]); return; }
    const timer = setTimeout(async () => {
      try {
        const { data } = await searchProducts(searchQuery);
        if (data.success) setSearchResults(data.products.slice(0, 6));
      } catch {}
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) { setSearchOpen(false); setSearchResults([]); }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { label: 'Home',       to: '/' },
    { label: 'Categories', to: '/products' },
    { label: 'Cart',       to: '/cart' },
    { label: 'Wishlist',   to: '/wishlist' },
    { label: 'Orders',     to: '/orders' },
  ];

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-card' : 'bg-white'}`}>
      <div className="section-padding">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <img 
              src="/Home Nest.png" 
              alt="Home Nest Logo" 
              className="h-10 md:h-12 w-auto object-contain hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                // Failback to default icon if image fails to load
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className="hidden w-10 h-10 bg-primary rounded-xl items-center justify-center shadow-md">
              <GiSolidLeaf className="text-white text-2xl" />
            </div>
            <div className="hidden sm:block">
              <span className="block text-base md:text-lg font-bold text-primary leading-tight">Home Nest</span>
              <span className="block text-[10px] md:text-xs text-gray-500 leading-tight font-medium">Pure Homemade. Naturally Yours.</span>
            </div>
          </Link>

          {/* Desktop Search Bar (Amazon/Flipkart style) */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-md mx-6 relative" ref={searchRef}>
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search for pickles, oils, honey, soaps..."
                className="w-full pl-4 pr-10 py-2 border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-sm outline-none transition-all shadow-sm"
                id="navbar-desktop-search"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors">
                <FiSearch size={18} />
              </button>
            </div>
            {/* Instant Search Results Dropdown */}
            {searchQuery.length >= 2 && searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50 max-h-80 overflow-y-auto">
                {searchResults.map(p => (
                  <Link
                    key={p.id}
                    to={`/product/${p.id}`}
                    onClick={() => { setSearchQuery(''); setSearchResults([]); }}
                    className="flex items-center gap-3 p-3 hover:bg-primary-50 transition-colors border-b border-gray-50 last:border-0"
                  >
                    <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-gray-100" />
                    <div>
                      <p className="text-sm font-medium text-dark line-clamp-1">{p.name}</p>
                      <p className="text-xs text-primary font-bold">₹{p.selling_price || p.price}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </form>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link pb-1 ${location.pathname === link.to ? 'text-primary after:w-full' : ''}`}
              >
                {link.label}
                {link.label === 'Wishlist' && wishlist.length > 0 && (
                  <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{wishlist.length}</span>
                )}
                {link.label === 'Cart' && cartCount > 0 && (
                  <span className="ml-1 bg-primary text-white text-xs rounded-full px-1.5 py-0.5">{cartCount}</span>
                )}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* Search (Mobile Only) */}
            <div ref={searchRef} className="relative md:hidden">
              <button
                id="navbar-search-btn"
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-xl hover:bg-primary-50 text-dark/70 hover:text-primary transition-all"
              >
                <FiSearch size={20} />
              </button>
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="fixed inset-x-4 top-16 z-50 sm:absolute sm:right-0 sm:top-12 sm:w-80 bg-white rounded-2xl shadow-2xl p-4 border border-gray-100"
                  >
                    <form onSubmit={handleSearch}>
                      <div className="flex gap-2">
                        <input
                          autoFocus
                          type="text"
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          placeholder="Search products..."
                          className="input-field text-sm"
                          id="navbar-search-input"
                        />
                        <button type="submit" className="btn-primary px-4 py-2 text-sm">Go</button>
                      </div>
                    </form>
                    {searchResults.length > 0 && (
                      <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                        {searchResults.map(p => (
                          <Link
                            key={p.id}
                            to={`/product/${p.id}`}
                            onClick={() => { setSearchOpen(false); setSearchQuery(''); setSearchResults([]); }}
                            className="flex items-center gap-3 p-2 hover:bg-primary-50 rounded-xl transition-colors"
                          >
                            <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                            <div>
                              <p className="text-sm font-medium text-dark">{p.name}</p>
                              <p className="text-xs text-primary font-semibold">₹{p.selling_price}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Cart icon */}
            <Link to="/cart" id="navbar-cart" className="relative p-2 rounded-xl hover:bg-primary-50 text-dark/70 hover:text-primary transition-all hidden sm:flex">
              <FiShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold animate-bounce">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* Wishlist */}
            <Link to="/wishlist" id="navbar-wishlist" className="relative p-2 rounded-xl hover:bg-primary-50 text-dark/70 hover:text-primary transition-all hidden sm:flex">
              <FiHeart size={20} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {wishlist.length > 9 ? '9+' : wishlist.length}
                </span>
              )}
            </Link>

            {/* Profile / Auth */}
            {isAuthenticated ? (
              <div ref={profileRef} className="relative">
                <button
                  id="navbar-profile-btn"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-2 rounded-xl hover:bg-primary-50 transition-all"
                >
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden md:block text-sm font-medium text-dark">{user?.name?.split(' ')[0]}</span>
                  <FiChevronDown size={14} className={`hidden md:block transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-12 w-52 bg-white rounded-2xl shadow-card-hover border border-gray-100 overflow-hidden"
                    >
                      <div className="p-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-dark">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.mobile}</p>
                      </div>
                      <div className="p-2">
                        <Link to="/profile" id="navbar-profile-link" className="flex items-colors gap-3 px-3 py-2 rounded-xl hover:bg-primary-50 text-dark/80 hover:text-primary transition-colors text-sm">
                          <FiUser size={16} /> My Profile
                        </Link>
                        <Link to="/orders" id="navbar-orders-link" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-primary-50 text-dark/80 hover:text-primary transition-colors text-sm">
                          <FiPackage size={16} /> My Orders
                        </Link>
                        <Link to="/wishlist" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-primary-50 text-dark/80 hover:text-primary transition-colors text-sm">
                          <FiHeart size={16} /> Wishlist
                        </Link>
                        {user && (user.email === 'homenest082026@gmail.com' || user.email === 'echoheaven2026@gmail.com' || user.email === 'jskapil08@gmail.com' || user.mobile?.replace(/\D/g, '').endsWith('9345121988') || user.mobile === '9999999999') && (
                          <Link to="/admin" id="navbar-admin-link" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-primary-50 text-dark/80 hover:text-primary transition-colors text-sm">
                            <FiGrid size={16} /> Admin Panel
                          </Link>
                        )}
                        <button
                          id="navbar-logout-btn"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-red-50 text-red-500 transition-colors text-sm mt-1"
                        >
                          <FiLogOut size={16} /> Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" id="navbar-login-btn" className="btn-primary px-4 py-2 text-sm whitespace-nowrap">
                Login
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              id="navbar-mobile-menu-btn"
              className="lg:hidden p-2 rounded-xl hover:bg-primary-50 text-dark/70 hover:text-primary transition-all"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-gray-100 bg-white"
          >
            <div className="section-padding py-4 space-y-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                    location.pathname === link.to ? 'bg-primary-50 text-primary' : 'text-dark/80 hover:bg-gray-50'
                  }`}
                >
                  {link.label}
                  {link.label === 'Wishlist' && wishlist.length > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{wishlist.length}</span>
                  )}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}


