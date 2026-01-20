const pool = require('../config/db');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs'); // <--- PENTING: Jangan lupa import ini

// 1. UPDATE PROFILE (Fitur User: Ganti Foto & Data Diri)
const updateProfile = async (req, res) => {
  console.log("--- DEBUG: Update Profile ---");
  
  try {
    const userId = req.user.id;
    const { name, no_hp, alamat } = req.body; 
    let fotoUrl = null;

    // Cek jika ada file foto yang diupload
    if (req.file) {
      fotoUrl = `http://localhost:3000/uploads/${req.file.filename}`;
    }

    // Update Database
    const query = `
      UPDATE users 
      SET 
        full_name = COALESCE($1, full_name),
        no_hp = COALESCE($2, no_hp),
        alamat = COALESCE($3, alamat),
        foto_url = COALESCE($4, foto_url)
      WHERE id = $5
      RETURNING id, employee_id, full_name, email, role, no_hp, alamat, foto_url
    `;

    const values = [name || null, no_hp || null, alamat || null, fotoUrl, userId];
    
    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const updatedUser = result.rows[0];
    const responseData = {
        ...updatedUser,
        name: updatedUser.full_name 
    };

    console.log("✅ Profile Updated:", responseData);
    res.json({ message: "Update berhasil", user: responseData });

  } catch (error) {
    console.error("🔥 Error Update Profile:", error);
    res.status(500).json({ message: "Gagal mengupdate profile" });
  }
};

// 2. CREATE EMPLOYEE (Fitur HR: Tambah Karyawan Baru)
// UPDATE: ID otomatis mulai dari SIBPP-010
const createEmployee = async (req, res) => {
    const { nik, full_name, role, department, email, password } = req.body;

    try {
        // A. LOGIKA GENERATE ID UNIK (SIBPP-XXX)
        // Ambil user terakhir berdasarkan ID database
        const lastUserResult = await pool.query("SELECT employee_id FROM users ORDER BY id DESC LIMIT 1");
        
        let nextNumber = 10; // <--- SET DEFAULT MULAI DARI 10

        if (lastUserResult.rows.length > 0) {
            const lastId = lastUserResult.rows[0].employee_id;
            
            // Cek apakah format ID terakhir sesuai (SIBPP-...)
            if (lastId && lastId.startsWith('SIBPP-')) {
                const currentNumber = parseInt(lastId.split('-')[1]); // Ambil angkanya
                
                // Jika angka terakhir sudah 10 atau lebih, lanjutkan urutannya (11, 12, dst)
                if (currentNumber >= 10) {
                    nextNumber = currentNumber + 1;
                } else {
                    // Jika angka terakhir masih di bawah 10 (misal 001), paksa lompat ke 10
                    nextNumber = 10;
                }
            }
        }

        // Format jadi 3 digit: 10 -> "010"
        const newEmployeeId = `SIBPP-${String(nextNumber).padStart(3, '0')}`;
        console.log("Generating New ID:", newEmployeeId);

        // B. Hash Password (Keamanan)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // C. Masukkan ke Database
        const newUser = await pool.query(
            `INSERT INTO users (employee_id, nik, full_name, role, department, email, password, is_active) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, true) RETURNING *`,
            [newEmployeeId, nik, full_name, role, department, email, hashedPassword]
        );

        res.json({ 
            message: "Karyawan berhasil ditambahkan!", 
            user: newUser.rows[0] 
        });

    } catch (error) {
        console.error("Error Create Employee:", error);
        if (error.code === '23505') { // Kode error duplicate data
            if (error.constraint && error.constraint.includes('users_email_key')) {
                return res.status(400).json({ message: "Email sudah digunakan." });
            }
            if (error.constraint && error.constraint.includes('users_nik_key')) {
                return res.status(400).json({ message: "NIK sudah terdaftar." });
            }
            if (error.constraint && error.constraint.includes('users_employee_id_key')) {
                 return res.status(400).json({ message: "Terjadi bentrok ID Karyawan, silakan coba lagi." });
            }
        }
        res.status(500).json({ message: "Server error saat menambah karyawan." });
    }
};

// 3. GET ALL EMPLOYEES (Fitur HR: List Karyawan)
const getAllEmployees = async (req, res) => {
  try {
    const query = `
      SELECT id, employee_id, nik, full_name, email, role, no_hp, department, is_active, foto_url
      FROM users
      ORDER BY id ASC
    `;
    
    const result = await pool.query(query);
    
    const users = result.rows.map(user => ({
        ...user,
        name: user.full_name
    }));

    res.json(users);
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ message: "Gagal mengambil data karyawan" });
  }
};

// 4. UPDATE USER (Fitur HR: Edit Data Karyawan)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, email, role, department, nik } = req.body; 

    // Tidak mengizinkan edit employee_id
    const query = `
      UPDATE users 
      SET full_name = $1, email = $2, role = $3, department = $4, nik = $5
      WHERE id = $6
    `;
    await pool.query(query, [full_name, email, role, department, nik, id]);
    
    res.json({ message: "Data karyawan diperbarui" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal update data karyawan" });
  }
};

// 5. DELETE USER (Fitur HR: Hapus Karyawan)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM users WHERE id = $1", [id]);
    res.json({ message: "Karyawan berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 6. TOGGLE STATUS (Fitur HR: Aktivasi/Deaktivasi Akun)
const toggleStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const check = await pool.query("SELECT is_active FROM users WHERE id = $1", [id]);
    
    if (check.rows.length === 0) return res.status(404).json({message: "User not found"});

    const newStatus = !check.rows[0].is_active;

    await pool.query("UPDATE users SET is_active = $1 WHERE id = $2", [newStatus, id]);
    
    res.json({ message: `Status berhasil diubah menjadi ${newStatus ? 'Active' : 'Inactive'}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Placeholder changePassword 
const changePassword = async (req, res) => {
    res.status(501).json({ message: "Fitur ganti password belum diimplementasikan" });
};

// Export semua fungsi
module.exports = { 
    updateProfile, 
    changePassword, 
    getAllEmployees, 
    createEmployee, 
    updateUser, 
    deleteUser, 
    toggleStatus 
};