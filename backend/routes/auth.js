const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, forgotPassword } = require('../controllers/authController');

router.post('/register', [
  body('name').notEmpty().trim(),
  body('mobile').notEmpty().isMobilePhone(),
  body('password').isLength({ min: 6 })
], register);

router.post('/login', [
  body('mobile').notEmpty(),
  body('password').notEmpty()
], login);

router.post('/forgot-password', forgotPassword);

module.exports = router;
