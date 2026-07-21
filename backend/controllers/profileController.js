const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/profile
exports.getProfile = async (req, res, next) => {
  try {
    const [[user]] = await pool.query(
      'SELECT id, name, mobile, email, address1, address2, city, district, state, pincode, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) { next(err); }
};

// PUT /api/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email, address1, address2, city, district, state, pincode } = req.body;
    await pool.query(
      `UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email),
       address1 = ?, address2 = ?, city = ?, district = ?, state = ?, pincode = ?
       WHERE id = ?`,
      [name || null, email || null, address1 || null, address2 || null, city || null, district || null, state || null, pincode || null, req.user.id]
    );
    const [[user]] = await pool.query(
      'SELECT id, name, mobile, email, address1, address2, city, district, state, pincode FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json({ success: true, message: 'Profile updated successfully.', user });
  } catch (err) { next(err); }
};

// PUT /api/profile/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ success: false, message: 'Both fields are required.' });

    const [[user]] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Current password is incorrect.' });

    const hashed = await bcrypt.hash(newPassword, 12);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) { next(err); }
};
