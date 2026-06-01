const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const asyncHandler = require('../middlewares/asyncHandler');
const userController = require('../controllers/userController');

const router = express.Router();

// Todas as rotas abaixo precisam de token válido.
router.get('/me', authMiddleware, asyncHandler(userController.getMe));
router.put('/me/password', authMiddleware, asyncHandler(userController.updateMyPassword));

module.exports = router;
