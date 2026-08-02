require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const authRoutes       = require('./routes/auth');
const productRoutes    = require('./routes/products');
const categoryRoutes   = require('./routes/categories');
const wishlistRoutes   = require('./routes/wishlist');
const orderRoutes      = require('./routes/orders');
const reviewRoutes     = require('./routes/reviews');
const profileRoutes    = require('./routes/profile');

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth',       authRoutes);
app.use('/api/products',   productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/wishlist',   wishlistRoutes);
app.use('/api/orders',     orderRoutes);
app.use('/api/reviews',    reviewRoutes);
app.use('/api/profile',    profileRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Home Nest API Running' }));

// Sitemap and Robots.txt serving
const path = require('path');
app.get('/sitemap.xml', (req, res) => {
  res.header('Content-Type', 'application/xml');
  res.sendFile(path.join(__dirname, '../frontend/public/sitemap.xml'));
});
app.get('/sitemap_index.xml', (req, res) => {
  res.header('Content-Type', 'application/xml');
  res.sendFile(path.join(__dirname, '../frontend/public/sitemap_index.xml'));
});
app.get('/robots.txt', (req, res) => {
  res.header('Content-Type', 'text/plain');
  res.sendFile(path.join(__dirname, '../frontend/public/robots.txt'));
});

// Error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🌿 Home Nest API running on http://localhost:${PORT}`);
});
