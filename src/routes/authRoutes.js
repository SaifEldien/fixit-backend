const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);

router.post('/login', authController.login);

router.post('/forgot-password-phone', authController.forgotPasswordForPhone);
router.post('/reset-password-phone', authController.resetPasswordForPhone);

router.post('/forgot-password-email', authController.forgotPasswordForEmail);
router.post('/reset-password-email', authController.resetPasswordForEmail);

module.exports = router;