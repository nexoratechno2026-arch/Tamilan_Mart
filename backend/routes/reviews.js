const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getReviews, addReview } = require('../controllers/reviewController');

router.get('/:productId',  getReviews);
router.post('/:productId', auth, addReview);

module.exports = router;
