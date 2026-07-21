const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { createOrder, getUserOrders, getOrderById } = require('../controllers/orderController');

router.post('/',     auth, createOrder);
router.get('/',      auth, getUserOrders);
router.get('/:id',   auth, getOrderById);

module.exports = router;
