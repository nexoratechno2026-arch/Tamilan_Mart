import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

const STORAGE_KEY = 'hn_cart';

const load = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
};
const save = (items) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(load);

  /* persist on every change */
  useEffect(() => { save(cartItems); }, [cartItems]);

  const addToCart = useCallback((product, qty = 1) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        const updated = prev.map(i =>
          i.id === product.id ? { ...i, qty: i.qty + qty } : i
        );
        toast.success(`${product.name} quantity updated in cart 🛒`);
        return updated;
      }
      toast.success(`${product.name} added to cart! 🛒`);
      return [...prev, { ...product, qty }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems(prev => prev.filter(i => i.id !== productId));
    toast.success('Item removed from cart');
  }, []);

  const updateQty = useCallback((productId, qty) => {
    if (qty < 1) return;
    setCartItems(prev => prev.map(i => i.id === productId ? { ...i, qty } : i));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    save([]);
  }, []);

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);

  const cartTotal = cartItems.reduce((s, i) => {
    const price = parseFloat(i.selling_price || (i.price - (i.price * (i.discount_percent || 0) / 100)));
    return s + price * i.qty;
  }, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQty, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
