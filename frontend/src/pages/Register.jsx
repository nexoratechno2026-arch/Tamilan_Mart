import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiPhone, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import { GiSolidLeaf } from 'react-icons/gi';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '../context/AuthContext';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';

export default function Register() {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]       = useState({ name: '', mobile: '', email: '', password: '', confirm: '' });
  const [showPw,  setShowPw]  = useState(false);
  const [loading, setLoading] = useState(false);

  const onChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.mobile || !form.password) { toast.error('Please fill all required fields'); return; }
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const result = await register(form.name, form.mobile, form.email, form.password);
      if (result.success) {
        toast.success('Account created successfully! 🌿');
        navigate('/');
      } else {
        toast.error(result.message || 'Registration failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) {
        toast.success(`Welcome, ${result.user.name}! 🌿`);
        navigate('/');
      } else {
        toast.error(result.message || 'Google signup failed');
      }
    } catch (err) {
      toast.error('Google signup failed. Try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-hero-gradient flex items-center justify-center py-12 px-4">
      <SEO
        title="Register – Home Nest"
        description="Create your Home Nest account to order pure homemade pickles, honey, cold pressed oils, and natural products."
        canonicalPath="/register"
      />
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-8 md:p-10"
        >
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-md">
                <GiSolidLeaf className="text-white text-3xl" />
              </div>
            </Link>
            <h1 className="text-2xl font-bold text-dark">Create Account</h1>
            <p className="text-gray-500 mt-1">Join Home Nest today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark mb-1.5">Full Name *</label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input id="reg-name" type="text" value={form.name} onChange={e => onChange('name', e.target.value)}
                  placeholder="Your full name" className="input-field pl-10" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark mb-1.5">Mobile Number *</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input id="reg-mobile" type="tel" value={form.mobile} onChange={e => onChange('mobile', e.target.value)}
                  placeholder="10-digit mobile number" className="input-field pl-10" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark mb-1.5">Email (Optional)</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input id="reg-email" type="email" value={form.email} onChange={e => onChange('email', e.target.value)}
                  placeholder="your@email.com" className="input-field pl-10" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark mb-1.5">Password *</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input id="reg-password" type={showPw ? 'text' : 'password'} value={form.password}
                  onChange={e => onChange('password', e.target.value)} placeholder="Min 6 characters"
                  className="input-field pl-10 pr-10" required />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark mb-1.5">Confirm Password *</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input id="reg-confirm" type="password" value={form.confirm}
                  onChange={e => onChange('confirm', e.target.value)} placeholder="Repeat password"
                  className="input-field pl-10" required />
              </div>
            </div>

             <button id="register-submit-btn" type="submit" disabled={loading}
              className="btn-primary w-full sm:py-3.5 py-2.5 flex items-center justify-center gap-2 mt-2 text-sm sm:text-base">
              {loading ? <div className="spinner w-5 h-5 border-2" /> : <>Create Account <FiArrowRight /></>}
            </button>

            <div className="relative flex items-center justify-center my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <span className="relative px-3 bg-white text-xs text-gray-500 uppercase">Or</span>
            </div>

            <button
              id="google-register-btn"
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full sm:py-3 py-2.5 px-4 border border-gray-200 rounded-xl flex items-center justify-center gap-3 bg-white text-gray-700 hover:bg-gray-50 transition-all duration-200 text-sm sm:text-base font-medium shadow-sm hover:shadow active:scale-[0.98] cursor-pointer"
            >
              <FcGoogle size={20} />
              Sign up with Google
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" id="go-login" className="text-primary font-semibold hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}


