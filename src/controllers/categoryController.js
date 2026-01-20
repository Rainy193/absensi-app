const pool = require('../config/db');

// 1. Ambil Semua Kategori
const getCategories = async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM ticket_categories ORDER BY id ASC");
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Tambah Kategori Baru
const createCategory = async (req, res) => {
    const { name, type } = req.body; // type: ISSUE, REQUEST, atau BOTH
    try {
        await pool.query(
            "INSERT INTO ticket_categories (name, type) VALUES ($1, $2)",
            [name, type]
        );
        res.status(201).json({ message: "Kategori berhasil ditambahkan" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Hapus Kategori
const deleteCategory = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query("DELETE FROM ticket_categories WHERE id = $1", [id]);
        res.json({ message: "Kategori dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getCategories, createCategory, deleteCategory };