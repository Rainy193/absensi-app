const jwt = require('jsonwebtoken');
require('dotenv').config();

// 1. VERIFY TOKEN (Satpam Pintu Utama)
// Middleware ini wajib dipasang paling depan di setiap route yang butuh login.
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Akses ditolak. Token tidak ditemukan." });
    }

    try {
        // Verifikasi token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "kunci_rahasia_cadangan");
        
        // Simpan data user (id, role, access_rights) ke request
        req.user = decoded;
        
        next();
    } catch (error) {
        return res.status(403).json({ message: "Token tidak valid atau kadaluarsa." });
    }
};

// 2. VERIFY PERMISSION (Satpam Khusus / Fitur Baru)
// Digunakan untuk mengecek izin spesifik (misal: 'create_payroll', 'view_dashboard')
const verifyPermission = (requiredPermission) => {
    return (req, res, next) => {
        // Pastikan req.user ada (artinya verifyToken sudah jalan duluan)
        if (!req.user) {
            return res.status(401).json({ message: "User belum terautentikasi." });
        }

        const userRole = req.user.role;
        // Ambil daftar izin dari token, default array kosong jika tidak ada
        const userPermissions = req.user.access_rights || [];

        // --- ATURAN 1: SUPER ADMIN SELALU LOLOS (BYPASS) ---
        // Ini memudahkan Super Admin agar tidak perlu setting izin untuk dirinya sendiri satu per satu
        if (userRole === 'Super Admin' || userRole === 'SuperAdmin') {
            return next();
        }

        // --- ATURAN 2: CEK IZIN SPESIFIK ---
        if (userPermissions.includes(requiredPermission)) {
            next(); // Izin ditemukan, silakan lewat
        } else {
            // Jika tidak punya izin
            console.log(`[BLOCKED] User ID ${req.user.id} (${userRole}) gagal akses: ${requiredPermission}`);
            return res.status(403).json({ 
                message: `Akses Ditolak. Anda tidak memiliki izin: ${requiredPermission}` 
            });
        }
    };
};

// 3. VERIFY HR (Legacy / Pendukung)
// Masih berguna jika Anda hanya ingin mengecek Role secara kasar tanpa izin detail
const verifyHR = (req, res, next) => {
    // Pastikan req.user ada
    if (!req.user) return res.status(401).json({ message: "User belum terautentikasi." });

    const allowedRoles = ['HR', 'Admin', 'Super Admin', 'SuperAdmin', 'Manager'];
    
    if (allowedRoles.includes(req.user.role)) {
        next();
    } else {
        res.status(403).json({ message: "Akses ditolak. Khusus HR/Admin." });
    }
};

module.exports = { verifyToken, verifyPermission, verifyHR };