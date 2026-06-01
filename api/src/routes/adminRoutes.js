const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const asyncHandler = require('../middlewares/asyncHandler');
const adminController = require('../controllers/adminController');

const router = express.Router();

// Rotas administrativas: exigem login e perfil ADMIN.
router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/users', asyncHandler(adminController.listUsers));
router.put('/users/:id/role', asyncHandler(adminController.updateUserRole));

module.exports = router;
