const express = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const authController = require('../controllers/authController');

const router = express.Router();

// Rotas públicas: cadastro e login não exigem JWT.
router.post('/signup', asyncHandler(authController.signup));
router.post('/login', asyncHandler(authController.login));

module.exports = router;
