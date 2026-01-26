const router = require("express").Router();
const authController = require("../controllers/authController");

// --- PERBAIKAN DISINI ---
// 1. Arahkan ke file 'authMiddleware' (bukan authorize)
// 2. Ambil fungsi 'verifyToken' (karena itu nama fungsi validasi token Anda)
const { verifyToken } = require("../middleware/authMiddleware");

// Route Login (Public)
router.post('/login', authController.login);

// Route Ganti Password (Perlu Login -> verifyToken)
router.post("/change-password", verifyToken, authController.changePassword);

// Route Admin Reset (Perlu Login -> verifyToken)
router.post("/admin/force-reset-password", verifyToken, authController.adminForceResetPassword);

// Opsional: Forgot Password Flow (Jika sudah dibuat)
if (authController.requestPasswordReset) {
    router.post("/forgot-password", authController.requestPasswordReset);
}

module.exports = router;