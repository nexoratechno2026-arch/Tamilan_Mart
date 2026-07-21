const pool = require('../config/db');

// GET /api/reviews/:productId
exports.getReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const [reviews] = await pool.query(
      `SELECT r.*, u.name AS user_name
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ?
       ORDER BY r.created_at DESC`,
      [productId]
    );
    const [[{ avg_rating, total }]] = await pool.query(
      'SELECT COALESCE(AVG(rating),0) AS avg_rating, COUNT(*) AS total FROM reviews WHERE product_id = ?',
      [productId]
    );
    res.json({ success: true, reviews, avg_rating: parseFloat(avg_rating).toFixed(1), total });
  } catch (err) { next(err); }
};

// POST /api/reviews/:productId
exports.addReview = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    const { rating, title, body } = req.body;

    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });

    // Check product exists
    const [[product]] = await pool.query('SELECT id FROM products WHERE id = ?', [productId]);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    await pool.query(
      `INSERT INTO reviews (product_id, user_id, rating, title, body)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), title = VALUES(title), body = VALUES(body)`,
      [productId, userId, rating, title || null, body || null]
    );
    res.json({ success: true, message: 'Review submitted successfully.' });
  } catch (err) { next(err); }
};
