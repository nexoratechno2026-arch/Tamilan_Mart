import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPhone, FiLock, FiArrowRight } from 'react-icons/fi';
import { GiSolidLeaf } from 'react-icons/gi';
import { forgotPassword } from '../services/api';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [mobile, setMobile]       = useState('');
  const [newPw,  setNewPw]        = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [loading, setLoading]     = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPw !== confirmPw) { toast.error('Passwords do not match'); return; }
    if (newPw.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const { data } = await forgotPassword({ mobile, newPassword: newPw });
      if (data.success) {
        toast.success('Password updated! Please login.');
        navigate('/login');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-hero-gradient flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-8 md:p-10"
        >
          <div className="text-center mb-8">
            <Link to="/" className="inline-block mb-4">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-md mx-auto">
                <GiSolidLeaf className="text-white text-3xl" />
              </div>
            </Link>
            <h1 className="text-2xl font-bold text-dark">Reset Password</h1>
            <p className="text-gray-500 mt-1">Enter your mobile and set a new password</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark mb-1.5">Registered Mobile Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input id="fp-mobile" type="tel" value={mobile} onChange={e => setMobile(e.target.value)}
                  placeholder="Enter mobile number" className="input-field pl-10" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1.5">New Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input id="fp-newpw" type="password" value={newPw} onChange={e => setNewPw(e.target.value)}
                  placeholder="New password" className="input-field pl-10" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark mb-1.5">Confirm New Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input id="fp-confirmpw" type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)}
                  placeholder="Confirm password" className="input-field pl-10" required />
              </div>
            </div>
            <button id="fp-submit-btn" type="submit" disabled={loading}
              className="btn-primary w-full sm:py-3.5 py-2.5 flex items-center justify-center gap-2 text-sm sm:text-base">
              {loading ? <div className="spinner w-5 h-5 border-2" /> : <>Reset Password <FiArrowRight /></>}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-6">
            Remember it?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">Back to Login</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}


