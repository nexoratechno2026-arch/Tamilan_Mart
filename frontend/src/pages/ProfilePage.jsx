import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiUser, FiPhone, FiMail, FiMapPin, FiEdit, FiSave, FiX,
  FiLock, FiPackage, FiHeart, FiLogOut
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { updateProfile, changePassword } from '../services/api';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';

const STATES = ['Tamil Nadu','Andhra Pradesh','Kerala','Karnataka','Telangana','Maharashtra','Other'];

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [tab,       setTab]       = useState('profile');
  const [editing,   setEditing]   = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [form,      setForm]      = useState({});
  const [pwForm,    setPwForm]    = useState({ currentPassword: '', newPassword: '', confirmNew: '' });
  const [pwSaving,  setPwSaving]  = useState(false);

  useEffect(() => {
    if (user) setForm({
      name:     user.name     || '',
      email:    user.email    || '',
      address1: user.address1 || '',
      address2: user.address2 || '',
      city:     user.city     || '',
      district: user.district || '',
      state:    user.state    || 'Tamil Nadu',
      pincode:  user.pincode  || '',
    });
  }, [user]);

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      await updateProfile(form);
      await refreshUser();
      toast.success('Profile updated!');
      setEditing(false);
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const handlePwChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmNew) { toast.error('New passwords do not match'); return; }
    if (pwForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setPwSaving(true);
    try {
      await changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmNew: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setPwSaving(false); }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const onFormChange = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const onPwChange   = (k, v) => setPwForm(f => ({ ...f, [k]: v }));

  return (
    <div className="section-padding py-10">
      <SEO title="My Profile – Home Nest" noindex={true} />
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-6 text-center mb-4">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <h2 className="font-bold text-dark text-lg">{user?.name}</h2>
            <p className="text-gray-500 text-sm">{user?.mobile}</p>
            {user?.email && <p className="text-gray-400 text-xs mt-1">{user.email}</p>}
          </div>

          <div className="card overflow-hidden">
            {[
              { id: 'profile',   label: 'My Profile',       icon: <FiUser />,    tab: 'profile' },
              { id: 'password',  label: 'Change Password',  icon: <FiLock />,    tab: 'password' },
            ].map(item => (
              <button
                key={item.id}
                id={`profile-tab-${item.id}`}
                onClick={() => setTab(item.tab)}
                className={`w-full flex items-center gap-3 px-5 py-4 text-sm font-medium border-l-4 transition-colors ${
                  tab === item.tab ? 'border-primary bg-primary-50 text-primary' : 'border-transparent text-dark/70 hover:bg-gray-50'
                }`}
              >
                {item.icon} {item.label}
              </button>
            ))}

            <Link to="/orders" className="w-full flex items-center gap-3 px-5 py-4 text-sm font-medium border-l-4 border-transparent text-dark/70 hover:bg-gray-50 transition-colors">
              <FiPackage /> My Orders
            </Link>
            <Link to="/wishlist" className="w-full flex items-center gap-3 px-5 py-4 text-sm font-medium border-l-4 border-transparent text-dark/70 hover:bg-gray-50 transition-colors">
              <FiHeart /> Wishlist
            </Link>

            <button
              id="profile-logout-btn"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-5 py-4 text-sm font-medium border-l-4 border-transparent text-red-500 hover:bg-red-50 transition-colors"
            >
              <FiLogOut /> Logout
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {tab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-dark">Personal Information</h2>
                {!editing ? (
                  <button id="profile-edit-btn" onClick={() => setEditing(true)} className="btn-secondary py-2 px-4 text-sm flex items-center gap-2">
                    <FiEdit size={14} /> Edit
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button id="profile-cancel-btn" onClick={() => setEditing(false)} className="btn-secondary py-2 px-4 text-sm flex items-center gap-2">
                      <FiX size={14} /> Cancel
                    </button>
                    <button id="profile-save-btn" onClick={handleProfileSave} disabled={saving} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
                      {saving ? '...' : <><FiSave size={14} /> Save</>}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Full Name" icon={<FiUser />} value={form.name} editing={editing} onChange={v => onFormChange('name', v)} id="pf-name" />
                <Field label="Mobile" icon={<FiPhone />} value={user?.mobile} editing={false} id="pf-mobile" />
                <Field label="Email" icon={<FiMail />} value={form.email} editing={editing} onChange={v => onFormChange('email', v)} id="pf-email" type="email" />

                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-dark mb-2 block flex items-center gap-2"><FiMapPin className="text-primary" /> Saved Address</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {editing ? (
                      <>
                        <input className="input-field sm:col-span-2" value={form.address1} onChange={e => onFormChange('address1', e.target.value)} placeholder="Address Line 1" id="pf-addr1" />
                        <input className="input-field sm:col-span-2" value={form.address2} onChange={e => onFormChange('address2', e.target.value)} placeholder="Address Line 2" id="pf-addr2" />
                        <input className="input-field" value={form.city} onChange={e => onFormChange('city', e.target.value)} placeholder="City" id="pf-city" />
                        <input className="input-field" value={form.district} onChange={e => onFormChange('district', e.target.value)} placeholder="District" id="pf-district" />
                        <select className="input-field" value={form.state} onChange={e => onFormChange('state', e.target.value)} id="pf-state">
                          {STATES.map(s => <option key={s}>{s}</option>)}
                        </select>
                        <input className="input-field" value={form.pincode} onChange={e => onFormChange('pincode', e.target.value)} placeholder="PIN Code" id="pf-pincode" maxLength={6} />
                      </>
                    ) : (
                      <p className="sm:col-span-2 text-gray-600 text-sm">
                        {[form.address1, form.address2, form.city, form.district, form.state, form.pincode].filter(Boolean).join(', ') || 'No address saved yet.'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'password' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6 md:p-8">
              <h2 className="text-xl font-bold text-dark mb-6">Change Password</h2>
              <form onSubmit={handlePwChange} className="space-y-4 max-w-md">
                <div>
                  <label className="text-sm font-medium text-dark mb-1.5 block">Current Password</label>
                  <input id="pw-current" type="password" value={pwForm.currentPassword}
                    onChange={e => onPwChange('currentPassword', e.target.value)}
                    className="input-field" required placeholder="Enter current password" />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark mb-1.5 block">New Password</label>
                  <input id="pw-new" type="password" value={pwForm.newPassword}
                    onChange={e => onPwChange('newPassword', e.target.value)}
                    className="input-field" required placeholder="Min 6 characters" />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark mb-1.5 block">Confirm New Password</label>
                  <input id="pw-confirm" type="password" value={pwForm.confirmNew}
                    onChange={e => onPwChange('confirmNew', e.target.value)}
                    className="input-field" required placeholder="Repeat new password" />
                </div>
                <button id="pw-save-btn" type="submit" disabled={pwSaving} className="btn-primary flex items-center gap-2">
                  {pwSaving ? 'Saving...' : <><FiSave /> Update Password</>}
                </button>
              </form>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, icon, value, editing, onChange, id, type = 'text' }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-dark mb-1.5 flex items-center gap-2 block">
        <span className="text-primary">{icon}</span> {label}
      </label>
      {editing ? (
        <input id={id} type={type} value={value || ''} onChange={e => onChange?.(e.target.value)} className="input-field" />
      ) : (
        <p className="text-gray-700 text-sm py-2">{value || '—'}</p>
      )}
    </div>
  );
}


