const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { verifyToken, verifyPermission } = require('../middleware/authMiddleware');

// 1. LIHAT KATEGORI (Semua User butuh ini buat dropdown)
// Aman, tidak perlu izin khusus, cukup login.
router.get('/', verifyToken, categoryController.getCategories);

// 2. KELOLA KATEGORI (Tambah & Hapus)
// GANTI 'manage_access' MENJADI 'manage_ticket_categories'
router.post('/', verifyToken, verifyPermission('manage_ticket_categories'), categoryController.createCategory);
router.delete('/:id', verifyToken, verifyPermission('manage_ticket_categories'), categoryController.deleteCategory);

module.exports = router;