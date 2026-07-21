const pool = require('../config/db');

// GET /api/products?page=1&limit=12&category=&search=&sort=
exports.getAllProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, category, search, sort = 'created_at', order = 'DESC', minPrice, maxPrice } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = ['1=1'];
    let params = [];

    if (category) { conditions.push('c.slug = ?'); params.push(category); }
    if (search)   { conditions.push('(p.name LIKE ? OR p.short_description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (minPrice) { conditions.push('p.price >= ?'); params.push(parseFloat(minPrice)); }
    if (maxPrice) { conditions.push('p.price <= ?'); params.push(parseFloat(maxPrice)); }

    const where = conditions.join(' AND ');

    const sortMap = {
      price_asc:  'p.price ASC',
      price_desc: 'p.price DESC',
      latest:     'p.created_at DESC',
      popular:    'p.is_bestseller DESC, p.created_at DESC',
    };
    const orderBy = sortMap[sort] || 'p.created_at DESC';

    const [products] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              ROUND(p.price - (p.price * p.discount_percent / 100), 2) AS selling_price,
              COALESCE(AVG(r.rating), 0) AS avg_rating,
              COUNT(r.id) AS review_count
       FROM products p
       JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id
       WHERE ${where}
       GROUP BY p.id
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(DISTINCT p.id) AS total FROM products p JOIN categories c ON p.category_id = c.id WHERE ${where}`,
      params
    );

    res.json({ success: true, products, total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

// GET /api/products/featured
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const [products] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              ROUND(p.price - (p.price * p.discount_percent / 100), 2) AS selling_price,
              COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(r.id) AS review_count
       FROM products p JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id
       WHERE p.is_featured = 1 GROUP BY p.id LIMIT 8`
    );
    res.json({ success: true, products });
  } catch (err) { next(err); }
};

// GET /api/products/bestsellers
exports.getBestsellers = async (req, res, next) => {
  try {
    const [products] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              ROUND(p.price - (p.price * p.discount_percent / 100), 2) AS selling_price,
              COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(r.id) AS review_count
       FROM products p JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id
       WHERE p.is_bestseller = 1 GROUP BY p.id LIMIT 8`
    );
    res.json({ success: true, products });
  } catch (err) { next(err); }
};

// GET /api/products/new-arrivals
exports.getNewArrivals = async (req, res, next) => {
  try {
    const [products] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              ROUND(p.price - (p.price * p.discount_percent / 100), 2) AS selling_price,
              COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(r.id) AS review_count
       FROM products p JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id
       WHERE p.is_new_arrival = 1 GROUP BY p.id LIMIT 8`
    );
    res.json({ success: true, products });
  } catch (err) { next(err); }
};

// GET /api/products/trending
exports.getTrending = async (req, res, next) => {
  try {
    const [products] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              ROUND(p.price - (p.price * p.discount_percent / 100), 2) AS selling_price,
              COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(r.id) AS review_count
       FROM products p JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id
       WHERE p.is_trending = 1 GROUP BY p.id LIMIT 8`
    );
    res.json({ success: true, products });
  } catch (err) { next(err); }
};

// GET /api/products/:id
exports.getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [[product]] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              ROUND(p.price - (p.price * p.discount_percent / 100), 2) AS selling_price,
              COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(r.id) AS review_count
       FROM products p JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id
       WHERE p.id = ? GROUP BY p.id`,
      [id]
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const [images] = await pool.query('SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order', [id]);
    const [related] = await pool.query(
      `SELECT p.*, ROUND(p.price - (p.price * p.discount_percent / 100), 2) AS selling_price
       FROM products p WHERE p.category_id = ? AND p.id != ? LIMIT 4`,
      [product.category_id, id]
    );

    res.json({ success: true, product: { ...product, images, related } });
  } catch (err) { next(err); }
};

// GET /api/products/search?q=
exports.searchProducts = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) return res.json({ success: true, products: [] });

    const [products] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              ROUND(p.price - (p.price * p.discount_percent / 100), 2) AS selling_price
       FROM products p JOIN categories c ON p.category_id = c.id
       WHERE p.name LIKE ? OR p.short_description LIKE ? OR c.name LIKE ?
       LIMIT 20`,
      [`%${q}%`, `%${q}%`, `%${q}%`]
    );
    res.json({ success: true, products });
  } catch (err) { next(err); }
};
