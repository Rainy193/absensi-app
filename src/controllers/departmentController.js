const pool = require('../config/db');

// 1. Ambil Semua Departemen
const getDepartments = async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM departments ORDER BY name ASC");
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Tambah Departemen Baru
const addDepartment = async (req, res) => {
    const { name } = req.body;
    try {
        const result = await pool.query(
            "INSERT INTO departments (name) VALUES ($1) RETURNING *", 
            [name]
        );
        res.json(result.rows[0]);
    } catch (error) {
        if (error.code === '23505') { // Error duplikat
            return res.status(400).json({ message: "Departemen sudah ada" });
        }
        res.status(500).json({ message: error.message });
    }
};

// 3. Hapus Departemen
const deleteDepartment = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query("DELETE FROM departments WHERE id = $1", [id]);
        res.json({ message: "Departemen dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDepartments, addDepartment, deleteDepartment };