import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEye, FiEyeOff, FiPhone, FiLock, FiArrowRight } from 'react-icons/fi';
import { GiSolidLeaf } from 'react-icons/gi';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '../context/AuthContext';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';

export default function Login() {
  const { login, loginWithGoogle } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [mobile,   setMobile]   = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!mobile || !password) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      const result = await login(mobile, password);
      if (result.success) {
        toast.success(`Welcome back, ${result.user?.name || 'User'}! 🌿`);
        navigate(from, { replace: true });
      } else {
        toast.error(result.message || 'Login failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Try again.');
    } finally { setLoading(false); }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) {
        toast.success(`Welcome back, ${result.user?.name || 'User'}! 🌿`);
        navigate(from, { replace: true });
      } else {
        toast.error(result.message || 'Google Login failed');
      }
    } catch (err) {
      toast.error('Google Login failed. Try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-hero-gradient flex items-center justify-center py-12 px-4">
      <SEO
        title="Login – Home Nest"
        description="Login to your Home Nest account to order pure homemade pickles, honey, cold pressed oils, and natural products."
        canonicalPath="/login"
      />
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-8 md:p-10"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-md">
                <GiSolidLeaf className="text-white text-3xl" />
              </div>
            </Link>
            <h1 className="text-2xl font-bold text-dark">Welcome Back!</h1>
            <p className="text-gray-500 mt-1">Sign in to your Home Nest account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-dark mb-2">Mobile Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  id="login-mobile"
                  type="tel"
                  value={mobile}
                  onChange={e => setMobile(e.target.value)}
                  placeholder="Enter your mobile number"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark mb-2">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                  required
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm text-primary hover:underline">Forgot Password?</Link>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className="btn-primary w-full sm:py-3.5 py-2.5 flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              {loading ? <div className="spinner w-5 h-5 border-2" /> : <>Sign In <FiArrowRight /></>}
            </button>

            <div className="relative flex items-center justify-center my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <span className="relative px-3 bg-white text-xs text-gray-500 uppercase">Or</span>
            </div>

            <button
              id="google-login-btn"
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full sm:py-3 py-2.5 px-4 border border-gray-200 rounded-xl flex items-center justify-center gap-3 bg-white text-gray-700 hover:bg-gray-50 transition-all duration-200 text-sm sm:text-base font-medium shadow-sm hover:shadow active:scale-[0.98] cursor-pointer"
            >
              <FcGoogle size={20} />
              Sign in with Google
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/register" id="go-register" className="text-primary font-semibold hover:underline">Register here</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}


