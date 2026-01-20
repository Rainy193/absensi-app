const express = require('express');
const router = express.Router();
const { login } = require('../controllers/authController');

// URL jadinya: POST http://localhost:3000/api/auth/login
router.post('/login', login);

module.exports = router;