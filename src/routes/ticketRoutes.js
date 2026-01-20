const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const { verifyToken, verifyPermission } = require('../middleware/authMiddleware');

// User: Buat Tiket
router.post('/', verifyToken, verifyPermission('create_ticket'), ticketController.createTicket);

// User: Tiket Saya
router.get('/my-tickets', verifyToken, verifyPermission('create_ticket'), ticketController.getMyTickets);

// Admin: Lihat Semua Tiket Masuk
router.get('/all', verifyToken, verifyPermission('view_all_tickets'), ticketController.getAllTickets);

// Admin: Jawab/Update Tiket
router.put('/:id', verifyToken, verifyPermission('solve_ticket'), ticketController.processTicket);

module.exports = router;