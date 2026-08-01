import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import CategoryPage from './pages/CategoryPage';
import SearchPage from './pages/SearchPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import NotFound from './pages/NotFound';
import InvoicePage from './pages/InvoicePage';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import { CartProvider } from './context/CartContext';
import CartPage from './pages/CartPage';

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
                <Route path="/cart"           element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
                <Route path="/invoice"          element={<ProtectedRoute><InvoicePage /></ProtectedRoute>} />
                <Route path="/profile"          element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/admin"            element={<AdminDashboard />} />
                <Route path="*"                 element={<NotFound />} />
              </Routes>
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


