const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { verifyToken, verifyPermission } = require('../middleware/authMiddleware');

// --- ROUTES UNTUK USER (KARYAWAN) ---

// 1. Lihat Daftar Event (Hybrid: User bisa lihat status joinnya)
router.get('/', verifyToken, eventController.getEvents);

// 2. Absen / Join Event (User melakukan Clock-in ke Event)
router.post('/join', verifyToken, eventController.joinEvent);


// --- ROUTES UNTUK ADMIN (MANAGE EVENTS) ---

// 3. Buat Event Baru
// Membutuhkan izin 'manage_events' (pastikan sudah disetting di tabel permissions)
router.post('/', verifyToken, verifyPermission('manage_events'), eventController.createEvent);

// 4. Hapus Event
router.delete('/:id', verifyToken, verifyPermission('manage_events'), eventController.deleteEvent);

// 5. Lihat Peserta Event (Detail per Event)
router.get('/:id/participants', verifyToken, verifyPermission('manage_events'), eventController.getEventParticipants);

router.get('/list', verifyToken, verifyPermission('view_recap'), eventController.getAllEventsList);
// 6. Rekap Absensi Event (Laporan Gabungan)
// Membutuhkan izin 'view_recap' (sama dengan rekap harian)
router.get('/recap/:event_id', verifyToken, verifyPermission('view_recap'), eventController.getEventAttendees);

module.exports = router;