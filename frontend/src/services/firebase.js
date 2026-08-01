import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updatePassword as fbUpdatePassword
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  addDoc, 
  deleteDoc,
  orderBy
} from 'firebase/firestore';

// Firebase configuration from Vite environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if firebase configuration is provided and valid
const isFirebaseConfigured = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'YOUR_FIREBASE_API_KEY' &&
  firebaseConfig.projectId;

let app;
let auth;
let db;
let isMock = true;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    isMock = false;
    console.log('🌿 Real Firebase Initialized successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize Real Firebase, falling back to Mock:', error);
    isMock = true;
  }
} else {
  console.log('ℹ️ Firebase credentials not found. Using local storage mock database.');
  isMock = true;
}

export { isMock, auth, db };

// ==========================================
// MOCK DATABASE & AUTH LAYER FOR LOCAL FALLBACK
// ==========================================

const getLocalData = (key, defaultVal = []) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultVal;
};

const setLocalData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const getSmartProductImage = (name = 'Product') => {
  const lower = String(name || '').toLowerCase();
  if (lower.includes('soap') || lower.includes('wine') || lower.includes('wash') || lower.includes('milk')) {
    return 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?auto=format&fit=crop&w=600&q=80';
  }
  if (lower.includes('podi') || lower.includes('keerai') || lower.includes('karuveppilai') || lower.includes('murungai') || lower.includes('paruppu') || lower.includes('powder') || lower.includes('spice') || lower.includes('masala')) {
    return 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80';
  }
  if (lower.includes('honey')) {
    return 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=600&q=80';
  }
  if (lower.includes('pickle') || lower.includes('mango')) {
    return 'https://images.unsplash.com/photo-1626200419199-391ae4be7a41?auto=format&fit=crop&w=600&q=80';
  }
  if (lower.includes('oil')) {
    return 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80';
  }
  if (lower.includes('snack') || lower.includes('murukku')) {
    return 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80';
  }
  return 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?auto=format&fit=crop&w=600&q=80';
};

let cachedSeedCategories = [];
let cachedSeedProducts = [];

// Seed initial mock database if empty
export const seedMockData = (categories, products) => {
  cachedSeedCategories = categories;
  cachedSeedProducts = products;
  if (!localStorage.getItem('tm_categories') || getLocalData('tm_categories').length === 0) {
    setLocalData('tm_categories', categories);
  }
  if (!localStorage.getItem('tm_products') || getLocalData('tm_products').length === 0) {
    setLocalData('tm_products', products);
  }
  if (!localStorage.getItem('tm_wishlist')) {
    setLocalData('tm_wishlist', []);
  }
  if (!localStorage.getItem('tm_orders')) {
    setLocalData('tm_orders', []);
  }
  if (!localStorage.getItem('tm_reviews')) {
    setLocalData('tm_reviews', []);
  }
  if (!localStorage.getItem('tm_users')) {
    setLocalData('tm_users', []);
  }
};

export const mockAuthService = {
  currentUser: getLocalData('tm_current_user', null),
  listeners: new Set(),
  
  onAuthStateChanged(callback) {
    this.listeners.add(callback);
    // Trigger immediately with current user
    callback(this.currentUser);
    return () => this.listeners.delete(callback);
  },

  notifyListeners() {
    this.listeners.forEach(cb => cb(this.currentUser));
  },

  async register(name, mobile, email, password) {
    const users = getLocalData('tm_users');
    
    // Check if mobile already exists
    if (users.find(u => u.mobile === mobile)) {
      throw new Error('Mobile number already registered');
    }
    // Check if email already exists
    if (email && users.find(u => u.email === email)) {
      throw new Error('Email address already registered');
    }

    const newUser = {
      uid: 'user_' + Math.random().toString(36).substr(2, 9),
      name,
      mobile,
      email: email || `${mobile}@tamilanmart.com`,
      password, // in a mock we store plain text for simplicity
      address1: '',
      address2: '',
      city: '',
      district: '',
      state: 'Tamil Nadu',
      pincode: '',
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    setLocalData('tm_users', users);
    
    this.currentUser = { uid: newUser.uid, email: newUser.email, name: newUser.name, mobile: newUser.mobile };
    setLocalData('tm_current_user', this.currentUser);
    this.notifyListeners();
    return { user: this.currentUser };
  },

  async login(mobile, password) {
    const users = getLocalData('tm_users');
    const user = users.find(u => u.mobile === mobile && u.password === password);
    if (!user) {
      throw new Error('Invalid mobile number or password');
    }

    this.currentUser = { uid: user.uid, email: user.email, name: user.name, mobile: user.mobile };
    setLocalData('tm_current_user', this.currentUser);
    this.notifyListeners();
    return { user: this.currentUser };
  },

  async logout() {
    this.currentUser = null;
    localStorage.removeItem('tm_current_user');
    this.notifyListeners();
  },

  async getProfile() {
    if (!this.currentUser) throw new Error('Not authenticated');
    const users = getLocalData('tm_users');
    const user = users.find(u => u.uid === this.currentUser.uid);
    if (!user) throw new Error('User profile not found');
    return user;
  },

  async updateProfile(data) {
    if (!this.currentUser) throw new Error('Not authenticated');
    const users = getLocalData('tm_users');
    const idx = users.findIndex(u => u.uid === this.currentUser.uid);
    if (idx === -1) throw new Error('User profile not found');

    users[idx] = { ...users[idx], ...data };
    setLocalData('tm_users', users);

    // Update current user cached info if changed
    this.currentUser = { 
      uid: users[idx].uid, 
      email: users[idx].email, 
      name: users[idx].name, 
      mobile: users[idx].mobile 
    };
    setLocalData('tm_current_user', this.currentUser);
    this.notifyListeners();
    return users[idx];
  },

  async changePassword(oldPassword, newPassword) {
    if (!this.currentUser) throw new Error('Not authenticated');
    const users = getLocalData('tm_users');
    const idx = users.findIndex(u => u.uid === this.currentUser.uid);
    if (idx === -1) throw new Error('User profile not found');

    if (users[idx].password !== oldPassword) {
      throw new Error('Incorrect current password');
    }

    users[idx].password = newPassword;
    setLocalData('tm_users', users);
  }
};

export const mockDbService = {
  async getCategories() {
    let cats = getLocalData('tm_categories');
    if ((!cats || cats.length === 0) && cachedSeedCategories.length > 0) {
      cats = cachedSeedCategories;
      setLocalData('tm_categories', cats);
    }
    return cats || [];
  },

  async getProducts() {
    let prods = getLocalData('tm_products');
    if (!prods || prods.length < cachedSeedProducts.length) {
      prods = cachedSeedProducts;
    }
    prods = prods.map(p => {
      let mainImg = p.image_url;
      if (!mainImg || mainImg.startsWith('data:image/svg') || mainImg === 'undefined' || mainImg === 'null') {
        mainImg = '/Home Nest.png';
      }
      return { ...p, image_url: mainImg, image_url_2: p.image_url_2 || '', image_url_3: p.image_url_3 || '' };
    });
    setLocalData('tm_products', prods);
    return prods || [];
  },

  async getProductById(id) {
    const products = getLocalData('tm_products');
    const product = products.find(p => String(p.id) === String(id));
    if (!product) throw new Error('Product not found');
    return product;
  },

  async getWishlist(uid) {
    const wishlist = getLocalData('tm_wishlist');
    return wishlist.filter(item => item.uid === uid).map(item => item.product);
  },

  async toggleWishlist(uid, product) {
    let wishlist = getLocalData('tm_wishlist');
    const index = wishlist.findIndex(item => item.uid === uid && String(item.product.id) === String(product.id));
    
    if (index > -1) {
      wishlist.splice(index, 1);
    } else {
      wishlist.push({
        id: 'wish_' + Math.random().toString(36).substr(2, 9),
        uid,
        product,
        created_at: new Date().toISOString()
      });
    }
    setLocalData('tm_wishlist', wishlist);
    return wishlist.filter(item => item.uid === uid);
  },

  async checkWishlist(uid, productId) {
    const wishlist = getLocalData('tm_wishlist');
    return wishlist.some(item => item.uid === uid && String(item.product.id) === String(productId));
  },

  async createOrder(uid, orderData) {
    const orders = getLocalData('tm_orders');
    const products = getLocalData('tm_products');

    const newOrderId = '100' + Math.floor(Math.random() * 9000 + 1000);
    const resolvedItems = orderData.items.map(item => {
      const prod = products.find(p => String(p.id) === String(item.product_id));
      return {
        product_id: item.product_id,
        name: prod ? prod.name : 'Unknown Product',
        price: prod ? parseFloat(prod.price - (prod.price * prod.discount_percent / 100)) : 0,
        quantity: item.quantity
      };
    });

    const totalAmount = resolvedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const newOrder = {
      id: newOrderId,
      uid,
      ...orderData,
      items: resolvedItems,
      total_amount: totalAmount,
      status: 'Pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    orders.push(newOrder);
    setLocalData('tm_orders', orders);
    return { success: true, orderId: newOrderId };
  },

  async getUserOrders(uid) {
    const orders = getLocalData('tm_orders');
    return orders.filter(o => o.uid === uid).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async getOrderById(id) {
    const orders = getLocalData('tm_orders');
    const order = orders.find(o => String(o.id) === String(id));
    if (!order) throw new Error('Order not found');
    return order;
  },

  async getReviews(productId) {
    const reviews = getLocalData('tm_reviews');
    return reviews.filter(r => String(r.product_id) === String(productId));
  },

  async addReview(uid, name, productId, reviewData) {
    const reviews = getLocalData('tm_reviews');
    
    // Check if review already exists
    const existing = reviews.find(r => r.uid === uid && String(r.product_id) === String(productId));
    if (existing) throw new Error('You have already reviewed this product');

    const newReview = {
      id: 'rev_' + Math.random().toString(36).substr(2, 9),
      product_id: productId,
      uid,
      user_name: name,
      rating: parseInt(reviewData.rating),
      title: reviewData.title,
      body: reviewData.body,
      created_at: new Date().toISOString()
    };

    reviews.push(newReview);
    setLocalData('tm_reviews', reviews);

    // Update product average rating in products list
    const products = getLocalData('tm_products');
    const prodIdx = products.findIndex(p => String(p.id) === String(productId));
    if (prodIdx > -1) {
      const prodReviews = reviews.filter(r => String(r.product_id) === String(productId));
      const totalRating = prodReviews.reduce((sum, r) => sum + r.rating, 0);
      products[prodIdx].avg_rating = totalRating / prodReviews.length;
      products[prodIdx].review_count = prodReviews.length;
      setLocalData('tm_products', products);
    }

    return newReview;
  },

  async addProduct(productData) {
    const products = getLocalData('tm_products');
    const newProduct = {
      ...productData,
      id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
      price: parseFloat(productData.price),
      discount_percent: parseInt(productData.discount_percent || 0),
      stock: parseInt(productData.stock || 0),
      avg_rating: 0,
      review_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    products.push(newProduct);
    setLocalData('tm_products', products);
    
    // Increment product count in categories list
    const categories = getLocalData('tm_categories');
    const catIdx = categories.findIndex(c => String(c.id) === String(productData.category_id) || c.name === productData.category_name);
    if (catIdx > -1) {
      categories[catIdx].product_count = (categories[catIdx].product_count || 0) + 1;
      setLocalData('tm_categories', categories);
    }
    return newProduct;
  },

  async updateProduct(id, productData) {
    const products = getLocalData('tm_products');
    const idx = products.findIndex(p => String(p.id) === String(id));
    if (idx === -1) throw new Error('Product not found');
    
    products[idx] = {
      ...products[idx],
      ...productData,
      price: parseFloat(productData.price),
      discount_percent: parseInt(productData.discount_percent || 0),
      stock: parseInt(productData.stock || 0),
      updated_at: new Date().toISOString()
    };
    setLocalData('tm_products', products);
    return products[idx];
  },

  async deleteProduct(id) {
    const products = getLocalData('tm_products');
    const target = products.find(p => String(p.id) === String(id));
    const filtered = products.filter(p => String(p.id) !== String(id));
    if (filtered.length === products.length) throw new Error('Product not found');
    setLocalData('tm_products', filtered);

    // Decrement product count in categories list
    if (target) {
      const categories = getLocalData('tm_categories');
      const catIdx = categories.findIndex(c => String(c.id) === String(target.category_id) || c.name === target.category_name);
      if (catIdx > -1) {
        categories[catIdx].product_count = Math.max(0, (categories[catIdx].product_count || 0) - 1);
        setLocalData('tm_categories', categories);
      }
    }
    return { success: true };
  },

  async addCategory(categoryData) {
    const categories = getLocalData('tm_categories');
    const newCategory = {
      ...categoryData,
      id: categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1,
      product_count: 0,
      created_at: new Date().toISOString()
    };
    categories.push(newCategory);
    setLocalData('tm_categories', categories);
    return newCategory;
  },

  async updateCategory(slug, categoryData) {
    const categories = getLocalData('tm_categories');
    const idx = categories.findIndex(c => c.slug === slug);
    if (idx === -1) throw new Error('Category not found');
    
    categories[idx] = {
      ...categories[idx],
      ...categoryData
    };
    setLocalData('tm_categories', categories);
    return categories[idx];
  },

  async deleteCategory(slug) {
    const categories = getLocalData('tm_categories');
    const filtered = categories.filter(c => c.slug !== slug);
    if (filtered.length === categories.length) throw new Error('Category not found');
    setLocalData('tm_categories', filtered);
    return { success: true };
  },

  async getAllOrders() {
    return getLocalData('tm_orders').sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async updateOrderStatus(orderId, status) {
    const orders = getLocalData('tm_orders');
    const idx = orders.findIndex(o => String(o.id) === String(orderId));
    if (idx === -1) throw new Error('Order not found');
    
    orders[idx].status = status;
    orders[idx].updated_at = new Date().toISOString();
    setLocalData('tm_orders', orders);
    return orders[idx];
  }
};
