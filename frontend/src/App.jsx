import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';

// Lazy loaded page components for optimal bundle splitting
const Login            = lazy(() => import('./pages/Login'));
const Register         = lazy(() => import('./pages/Register'));
const ForgotPassword  = lazy(() => import('./pages/ForgotPassword'));
const Products         = lazy(() => import('./pages/Products'));
const ProductDetail    = lazy(() => import('./pages/ProductDetail'));
const CategoryPage     = lazy(() => import('./pages/CategoryPage'));
const SearchPage       = lazy(() => import('./pages/SearchPage'));
const WishlistPage     = lazy(() => import('./pages/WishlistPage'));
const CheckoutPage     = lazy(() => import('./pages/CheckoutPage'));
const OrdersPage       = lazy(() => import('./pages/OrdersPage'));
const CartPage         = lazy(() => import('./pages/CartPage'));
const InvoicePage      = lazy(() => import('./pages/InvoicePage'));
const ProfilePage      = lazy(() => import('./pages/ProfilePage'));
const AdminDashboard   = lazy(() => import('./pages/AdminDashboard'));
const NotFound         = lazy(() => import('./pages/NotFound'));

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-10 h-10 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <ScrollToTop />
            <div className="flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-1">
                <Suspense fallback={<PageFallback />}>
                  <Routes>
                    <Route path="/"                 element={<Home />} />
                    <Route path="/login"            element={<Login />} />
                    <Route path="/register"         element={<Register />} />
                    <Route path="/forgot-password"  element={<ForgotPassword />} />
                    <Route path="/products"         element={<Products />} />
                    <Route path="/product/:id"      element={<ProductDetail />} />
                    <Route path="/category/:slug"   element={<CategoryPage />} />
                    <Route path="/search"           element={<SearchPage />} />
                    <Route path="/wishlist"         element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
                    <Route path="/checkout"         element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                    <Route path="/orders"           element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
                    <Route path="/cart"             element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
                    <Route path="/invoice"          element={<ProtectedRoute><InvoicePage /></ProtectedRoute>} />
                    <Route path="/profile"          element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                    <Route path="/admin"            element={<AdminDashboard />} />
                    <Route path="*"                 element={<NotFound />} />
                  </Routes>
                </Suspense>
              </main>
              <Footer />
            </div>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
