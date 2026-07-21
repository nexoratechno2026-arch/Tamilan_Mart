const express = require('express');
const router = express.Router();
const {
  getAllProducts, getFeaturedProducts, getBestsellers,
  getNewArrivals, getTrending, getProductById, searchProducts
} = require('../controllers/productController');

router.get('/',              getAllProducts);
router.get('/featured',      getFeaturedProducts);
router.get('/bestsellers',   getBestsellers);
router.get('/new-arrivals',  getNewArrivals);
router.get('/trending',      getTrending);
router.get('/search',        searchProducts);
router.get('/:id',           getProductById);

module.exports = router;
