const express = require('express');
const router = express.Router();
const assetController = require('../controllers/assetController');
const { verifyToken, verifyPermission } = require('../middleware/authMiddleware');

// --- ASSET CRUD ---
// Lihat Daftar Aset (Bisa dilihat semua yang punya izin 'view_assets')
router.get('/', verifyToken, verifyPermission('view_assets'), assetController.getAllAssets);

router.get('/borrowed', verifyToken, verifyPermission('view_assets'), assetController.getBorrowedAssets);

// Tambah Aset (Hanya Admin 'manage_assets')
router.post('/', verifyToken, verifyPermission('manage_assets'), assetController.createAsset);

router.put('/:id', verifyToken, verifyPermission('manage_assets'), assetController.updateAsset);

// Hapus Aset
router.delete('/:id', verifyToken, verifyPermission('manage_assets'), assetController.deleteAsset);

// --- PEMINJAMAN ---
// Ajukan Pinjam (Karyawan 'create_asset_request')
router.post('/request', verifyToken, verifyPermission('create_asset_request'), assetController.createRequest);

// Lihat Request Saya (Karyawan)
router.get('/my-requests', verifyToken, verifyPermission('create_asset_request'), assetController.getMyRequests);

// Lihat Semua Request Masuk (Admin 'approve_asset_request')
router.get('/requests/all', verifyToken, verifyPermission('approve_asset_request'), assetController.getAllRequests);

// Approve/Reject (Admin 'approve_asset_request')
router.put('/requests/:id', verifyToken, verifyPermission('approve_asset_request'), assetController.updateRequestStatus);

module.exports = router;