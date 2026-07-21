const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getWishlist, addToWishlist, removeFromWishlist, checkWishlist } = require('../controllers/wishlistController');

router.get('/',                    auth, getWishlist);
router.post('/add',                auth, addToWishlist);
router.delete('/remove/:productId',auth, removeFromWishlist);
router.get('/check/:productId',    auth, checkWishlist);

module.exports = router;
