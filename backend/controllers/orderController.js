const pool = require('../config/db');

// POST /api/orders
exports.createOrder = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const userId = req.user.id;
    const {
      full_name, mobile, email, address1, address2,
      city, district, state, pincode, landmark, notes,
      items // [{ product_id, quantity }]
    } = req.body;

    if (!items || items.length === 0) return res.status(400).json({ success: false, message: 'No items in order.' });

    // Fetch product prices
    const productIds = items.map(i => i.product_id);
    const [products] = await conn.query(
      `SELECT id, name, price, discount_percent, stock FROM products WHERE id IN (?)`,
      [productIds]
    );

    const productMap = {};
    products.forEach(p => productMap[p.id] = p);

    let total = 0;
    for (const item of items) {
      const p = productMap[item.product_id];
      if (!p) return res.status(400).json({ success: false, message: `Product ${item.product_id} not found.` });
      if (p.stock < item.quantity) return res.status(400).json({ success: false, message: `Insufficient stock for ${p.name}.` });
      const sellingPrice = p.price - (p.price * p.discount_percent / 100);
      total += sellingPrice * item.quantity;
    }

    await conn.beginTransaction();

    const [orderResult] = await conn.query(
      `INSERT INTO orders (user_id, full_name, mobile, email, address1, address2, city, district, state, pincode, landmark, notes, total_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, full_name, mobile, email || null, address1, address2 || null, city, district, state, pincode, landmark || null, notes || null, total.toFixed(2)]
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      const p = productMap[item.product_id];
      const sellingPrice = (p.price - (p.price * p.discount_percent / 100)).toFixed(2);
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity) VALUES (?, ?, ?, ?, ?)`,
        [orderId, item.product_id, p.name, sellingPrice, item.quantity]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    await conn.commit();
    res.status(201).json({ success: true, message: 'Order placed successfully!', orderId, total: total.toFixed(2) });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

// GET /api/orders (user's orders)
exports.getUserOrders = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [orders] = await pool.query(
      `SELECT o.*, GROUP_CONCAT(oi.name SEPARATOR ', ') AS product_names
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [userId]
    );
    res.json({ success: true, orders });
  } catch (err) { next(err); }
};

// GET /api/orders/:id
exports.getOrderById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [[order]] = await pool.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [id, userId]);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const [items] = await pool.query(
      `SELECT oi.*, p.image_url FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [id]
    );
    res.json({ success: true, order: { ...order, items } });
  } catch (err) { next(err); }
};
