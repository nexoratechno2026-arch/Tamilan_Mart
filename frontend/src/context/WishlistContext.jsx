import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getWishlist, addToWishlist, removeFromWishlist } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) { setWishlist([]); return; }
    setLoading(true);
    try {
      const { data } = await getWishlist();
      if (data.success) setWishlist(data.wishlist);
    } catch {} finally { setLoading(false); }
  }, [isAuthenticated]);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const isInWishlist = (productId) => wishlist.some(w => w.id === productId);

  const toggleWishlist = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to use wishlist');
      return false;
    }
    try {
      if (isInWishlist(product.id)) {
        await removeFromWishlist(product.id);
        setWishlist(prev => prev.filter(w => w.id !== product.id));
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product.id);
        setWishlist(prev => [...prev, { ...product, added_at: new Date().toISOString() }]);
        toast.success('Added to wishlist! 🌿');
      }
      return true;
    } catch {
      toast.error('Something went wrong');
      return false;
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlist, loading, isInWishlist, toggleWishlist, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};


