const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { verifyToken, verifyPermission } = require('../middleware/authMiddleware');

// Public (Authenticated) - Untuk Dropdown Ticket
router.get('/', verifyToken, projectController.getProjects);

// Admin Only - Manage Projects
// Pastikan permission 'manage_projects' sudah ada atau gunakan 'manage_tickets' sementara
router.post('/', verifyToken, verifyPermission('manage_tickets'), projectController.createProject);
router.put('/:id', verifyToken, verifyPermission('manage_tickets'), projectController.updateProject);
router.delete('/:id', verifyToken, verifyPermission('manage_tickets'), projectController.deleteProject);

module.exports = router;