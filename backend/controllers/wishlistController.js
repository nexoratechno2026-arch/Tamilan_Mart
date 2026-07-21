const pool = require('../config/db');

// GET /api/wishlist
exports.getWishlist = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [items] = await pool.query(
      `SELECT w.id AS wishlist_id, p.*,
              ROUND(p.price - (p.price * p.discount_percent / 100), 2) AS selling_price,
              c.name AS category_name, c.slug AS category_slug,
              w.created_at AS added_at
       FROM wishlist w
       JOIN products p ON w.product_id = p.id
       JOIN categories c ON p.category_id = c.id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [userId]
    );
    res.json({ success: true, wishlist: items });
  } catch (err) { next(err); }
};

// POST /api/wishlist/add
exports.addToWishlist = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { product_id } = req.body;
    if (!product_id) return res.status(400).json({ success: false, message: 'product_id is required.' });

    // Check product exists
    const [[product]] = await pool.query('SELECT id FROM products WHERE id = ?', [product_id]);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    await pool.query(
      'INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)',
      [userId, product_id]
    );
    res.json({ success: true, message: 'Added to wishlist.' });
  } catch (err) { next(err); }
};

// DELETE /api/wishlist/remove/:productId
exports.removeFromWishlist = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    await pool.query('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', [userId, productId]);
    res.json({ success: true, message: 'Removed from wishlist.' });
  } catch (err) { next(err); }
};

// GET /api/wishlist/check/:productId
exports.checkWishlist = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    const [[row]] = await pool.query(
      'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );
    res.json({ success: true, inWishlist: !!row });
  } catch (err) { next(err); }
};
