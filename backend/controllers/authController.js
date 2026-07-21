const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { validationResult } = require('express-validator');

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { name, mobile, email, password } = req.body;

    // Check existing user
    const [existing] = await pool.query('SELECT id FROM users WHERE mobile = ?', [mobile]);
    if (existing.length > 0) return res.status(409).json({ success: false, message: 'Mobile number already registered.' });

    if (email) {
      const [emailCheck] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
      if (emailCheck.length > 0) return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (name, mobile, email, password) VALUES (?, ?, ?, ?)',
      [name, mobile, email || null, hashedPassword]
    );

    const token = jwt.sign({ id: result.insertId, mobile }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: { id: result.insertId, name, mobile, email: email || null }
    });
  } catch (err) { next(err); }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { mobile, password } = req.body;

    const [users] = await pool.query('SELECT * FROM users WHERE mobile = ?', [mobile]);
    if (users.length === 0) return res.status(401).json({ success: false, message: 'Invalid mobile number or password.' });

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid mobile number or password.' });

    const token = jwt.sign({ id: user.id, mobile: user.mobile }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: { id: user.id, name: user.name, mobile: user.mobile, email: user.email }
    });
  } catch (err) { next(err); }
};

// POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const { mobile, newPassword } = req.body;
    if (!mobile || !newPassword) return res.status(400).json({ success: false, message: 'Mobile and new password required.' });

    const [users] = await pool.query('SELECT id FROM users WHERE mobile = ?', [mobile]);
    if (users.length === 0) return res.status(404).json({ success: false, message: 'No account found with this mobile number.' });

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await pool.query('UPDATE users SET password = ? WHERE mobile = ?', [hashedPassword, mobile]);

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) { next(err); }
};
