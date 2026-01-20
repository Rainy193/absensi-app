const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs'); 
require('dotenv').config();

// 1. FUNGSI LOGIN (Updated: Support Access Rights)
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Cek Email
    // SELECT * akan otomatis mengambil kolom 'access_rights' yang baru kita buat
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Email tidak terdaftar." });
    }

    const user = result.rows[0];
    let isMatch = false;

    // --- LOGIKA HYBRID ---
    // A. Cek plain text (Dev/Super Admin)
    if (user.password === password) {
        isMatch = true;
    } 
    // B. Cek Bcrypt (User Normal)
    else {
        isMatch = await bcrypt.compare(password, user.password);
    }

    if (!isMatch) {
      return res.status(400).json({ message: "Password salah." });
    }
    // ---------------------

    // 3. Cek Status Aktif
    if (!user.is_active) {
      return res.status(403).json({ 
        message: "Akun Anda dinonaktifkan. Silakan hubungi HRD." 
      });
    }

    // 4. Buat Token JWT
    // PENTING: Kita masukkan access_rights ke dalam token
    const token = jwt.sign(
      { 
        id: user.id, 
        role: user.role, 
        email: user.email,
        access_rights: user.access_rights || [] // <--- TAMBAHAN PENTING
      },
      process.env.JWT_SECRET || "kunci_rahasia_cadangan", 
      { expiresIn: '24h' }
    );

    // Data yang dikirim ke Frontend
    const userData = {
        id: user.id,
        name: user.full_name, 
        email: user.email,
        role: user.role,
        department: user.department,
        foto_url: user.foto_url,
        access_rights: user.access_rights || [] // <--- TAMBAHAN PENTING (Agar Frontend tahu menu apa yg dibuka)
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

// 2. FUNGSI GET ME (Updated: Fetch Access Rights)
const getMe = async (req, res) => {
  try {
    if (!req.user) {
      throw new Error("Token valid, tapi data user tidak terbaca.");
    }

    const userId = req.user.id;
    
    // Query Lengkap 
    // PENTING: Tambahkan 'access_rights' di sini agar tidak hilang saat refresh page
    const query = `
      SELECT 
        id, 
        employee_id, 
        nik,
        full_name AS name, 
        email, 
        role,
        department,
        no_hp,          
        alamat,         
        foto_url,
        is_active,
        access_rights        
      FROM users 
      WHERE id = $1
    `;

    const result = await pool.query(query, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    // Kirim data user ke frontend
    res.json(result.rows[0]);

  } catch (error) {
    console.error("🔥 ERROR DI getMe:", error.message);
    res.status(500).json({ 
      message: "Gagal memuat data user", 
      errorDetail: error.message 
    });
  }
};

// 3. GET ALL USERS (Opsional)
const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query('SELECT id, full_name as name, email, role, department FROM users');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { login, getAllUsers, getMe };