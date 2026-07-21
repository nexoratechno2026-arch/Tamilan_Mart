const pool = require('../config/db');

// GET /api/categories
exports.getAllCategories = async (req, res, next) => {
  try {
    const [categories] = await pool.query(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.name ASC`
    );
    res.json({ success: true, categories });
  } catch (err) { next(err); }
};

// GET /api/categories/:slug
exports.getCategoryBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const [[category]] = await pool.query('SELECT * FROM categories WHERE slug = ?', [slug]);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });
    res.json({ success: true, category });
  } catch (err) { next(err); }
};
