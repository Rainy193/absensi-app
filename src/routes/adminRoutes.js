const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, verifyPermission } = require('../middleware/authMiddleware');

// Route ini SANGAT AMAN. Hanya user dengan izin 'manage_access' (Super Admin) yang bisa masuk.
router.get('/users-access', verifyToken, verifyPermission('manage_access'), adminController.getAllUsersAccess);
router.put('/users-access/:id', verifyToken, verifyPermission('manage_access'), adminController.updateUserAccess);

module.exports = router;