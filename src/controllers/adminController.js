const pool = require('../config/db');

// 1. Ambil Semua User & Data Izinnya
const getAllUsersAccess = async (req, res) => {
    try {
        // Ambil semua user urut berdasarkan ID
        const result = await pool.query(`
            SELECT id, full_name, email, role, department, access_rights 
            FROM users 
            ORDER BY id ASC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error("Error Admin Get Users:", error);
        res.status(500).json({ message: "Gagal mengambil data user." });
    }
};

// 2. Update Izin User
const updateUserAccess = async (req, res) => {
    const { id } = req.params;
    const { access_rights } = req.body; // Array string dari frontend

    try {
        await pool.query(
            `UPDATE users SET access_rights = $1 WHERE id = $2`,
            [access_rights, id]
        );
        res.json({ message: "Hak akses berhasil diperbarui!" });
    } catch (error) {
        console.error("Error Admin Update:", error);
        res.status(500).json({ message: "Gagal update izin." });
    }
};

module.exports = { getAllUsersAccess, updateUserAccess };