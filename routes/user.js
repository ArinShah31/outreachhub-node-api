const express = require('express');
const router = express.Router();
const { login, logout } = require('../controllers/userController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/login', login);
router.post('/logout', authMiddleware, logout);

module.exports = router;