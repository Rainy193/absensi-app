const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs'); 
require('dotenv').config();

// ==========================================
// 1. FUNGSI LOGIN (Updated: Support Access Rights)
// ==========================================
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Cek Email
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Email tidak terdaftar." });
    }

    const user = result.rows[0];
    let isMatch = false;

    // --- LOGIKA HYBRID (Plain Text vs Bcrypt) ---
    if (user.password === password) {
        isMatch = true; // Password lama (belum di-hash)
    } else {
        isMatch = await bcrypt.compare(password, user.password); // Password baru (sudah di-hash)
    }

    if (!isMatch) {
      return res.status(400).json({ message: "Password salah." });
    }

    // Cek Status Aktif
    if (!user.is_active) {
      return res.status(403).json({ 
        message: "Akun Anda dinonaktifkan. Silakan hubungi HRD." 
      });
    }

    // Buat Token JWT
    const token = jwt.sign(
      { 
        id: user.id, 
        role: user.role, 
        email: user.email,
        access_rights: user.access_rights || [] 
      },
      process.env.JWT_SECRET || "kunci_rahasia_cadangan", 
      { expiresIn: '24h' }
    );

    // Data user untuk Frontend
    const userData = {
        id: user.id,
        name: user.full_name, 
        email: user.email,
        role: user.role,
        department: user.department,
        foto_url: user.foto_url,
        access_rights: user.access_rights || [] 
    };

    res.json({
      message: "Login berhasil",
      token: token,
      user: userData
    });

  } catch (error) {
    console.error("🔥 ERROR LOGIN:", error); 
    res.status(500).json({ message: "Terjadi kesalahan pada server." });
  }
};

// ==========================================
// 2. FUNGSI GET ME (Profile Data)
// ==========================================
const getMe = async (req, res) => {
  try {
    if (!req.user) {
      throw new Error("Token valid, tapi data user tidak terbaca.");
    }

    const userId = req.user.id;
    
    const query = `
      SELECT 
        id, employee_id, nik, full_name AS name, 
        email, role, department, no_hp, alamat, 
        foto_url, is_active, access_rights        
      FROM users 
      WHERE id = $1
    `;

    const result = await pool.query(query, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error("🔥 ERROR DI getMe:", error.message);
    res.status(500).json({ message: "Gagal memuat data user" });
  }
};

// ==========================================
// 3. GET ALL USERS (Opsional)
// ==========================================
const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query('SELECT id, full_name as name, email, role, department FROM users');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 4. CHANGE PASSWORD (User Ganti Sendiri)
// ==========================================
const changePassword = async (req, res) => {
    try {
        const user_id = req.user.id; 
        const { old_password, new_password } = req.body;

        if (!old_password || !new_password) {
            return res.status(400).json({ message: "Password lama dan baru harus diisi!" });
        }
        if (new_password.length < 6) {
            return res.status(400).json({ message: "Password baru minimal 6 karakter!" });
        }

        const userResult = await pool.query("SELECT password FROM users WHERE id = $1", [user_id]);
        
        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: "User tidak ditemukan." });
        }

        const currentHash = userResult.rows[0].password;

        // Cek Password Lama
        // Kita handle logic hybrid juga disini jaga-jaga user masih pakai password lama (plain)
        let isMatch = false;
        if (currentHash === old_password) {
             isMatch = true; 
        } else {
             isMatch = await bcrypt.compare(old_password, currentHash);
        }

        if (!isMatch) {
            return res.status(400).json({ message: "Password lama salah!" });
        }

        // Hash Password Baru
        const salt = await bcrypt.genSalt(10);
        const newHash = await bcrypt.hash(new_password, salt);

        await pool.query("UPDATE users SET password = $1 WHERE id = $2", [newHash, user_id]);

        res.json({ message: "Password berhasil diganti!" });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
};

// ==========================================
// 5. FORGOT PASSWORD FLOW (Admin Approval)
// ==========================================

// A. User: Request Reset Password (di halaman login)
const requestPasswordReset = async (req, res) => {
    const { email } = req.body;
    try {
        // Cek apakah email ada
        const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        
        if (user.rows.length > 0) {
            // Jika ada, tandai bahwa user ini minta reset
            // Pastikan kolom 'reset_requested' sudah dibuat di database!
            await pool.query("UPDATE users SET reset_requested = TRUE WHERE email = $1", [email]);
        }

        // Kita selalu return sukses agar hacker tidak bisa menebak email mana yang valid
        res.json({ message: "Permintaan dikirim. Hubungi Admin jika belum diproses." });
    } catch (error) {
        console.error(error.message);
        res.status(500).send("Server Error");
    }
};

// B. Admin: Lihat Daftar User yang Lupa Password
const getResetRequests = async (req, res) => {
    try {
        const users = await pool.query("SELECT id, full_name as name, email, role, department FROM users WHERE reset_requested = TRUE");
        res.json(users.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).send("Server Error");
    }
};

// C. Admin: Reset Password User (Eksekusi)
const adminResetUserPassword = async (req, res) => {
    const { user_id, new_password } = req.body;
    
    if (!new_password || new_password.length < 6) {
        return res.status(400).json({ message: "Password minimal 6 karakter" });
    }

    try {
        // Hash Password Baru
        const salt = await bcrypt.genSalt(10);
        const bcryptPassword = await bcrypt.hash(new_password, salt);

        // Update Password & Matikan status reset_requested
        await pool.query(
            "UPDATE users SET password = $1, reset_requested = FALSE WHERE id = $2",
            [bcryptPassword, user_id]
        );

        res.json({ message: "Password user berhasil direset!" });
    } catch (error) {
        console.error(error.message);
        res.status(500).send("Server Error");
    }
};

const adminForceResetPassword = async (req, res) => {
    // Ambil ID user yang mau direset & Password Baru dari Body
    const { user_id, new_password } = req.body;

    // Validasi sederhana
    if (!user_id || !new_password) {
        return res.status(400).json({ message: "User ID dan Password Baru harus diisi!" });
    }
    if (new_password.length < 6) {
        return res.status(400).json({ message: "Password minimal 6 karakter!" });
    }

    try {
        // Enkripsi Password Baru
        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(new_password, salt);

        // Update Database langsung
        await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashPassword, user_id]);

        res.json({ message: "Password user berhasil direset oleh Admin." });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
};

// ==========================================
// EXPORTS
// ==========================================
module.exports = { 
    login, 
    getAllUsers, 
    getMe, 
    changePassword,
    // Tambahan untuk Forgot Password:
    requestPasswordReset,
    getResetRequests,
    adminResetUserPassword,
    adminForceResetPassword
};