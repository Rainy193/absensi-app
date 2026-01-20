const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken, verifyPermission } = require('../middleware/authMiddleware');

// 1. Clock In (User)
router.post('/clock-in', verifyToken, attendanceController.clockIn);

// 2. Clock Out (User)
router.post('/clock-out', verifyToken, attendanceController.clockOut);

// 3. Status Hari Ini (User)
router.get('/today', verifyToken, attendanceController.checkTodayStatus);

// 4. Riwayat Pribadi (User) - Support Filter Tanggal
router.get('/history', verifyToken, attendanceController.getHistory);

// --- BARU: ROUTE REKAP ADMIN ---
// Akses: /api/attendance/recap
// Pastikan user punya izin 'view_recap' atau 'view_all_attendance'
// Jika belum setting permission, bisa hapus verifyPermission sementara
router.get('/recap', verifyToken, verifyPermission('view_recap'), attendanceController.getAllAttendanceRecap);

module.exports = router;