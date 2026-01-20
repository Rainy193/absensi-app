const pool = require('../config/db');

// 1. Buat Tiket Baru (Karyawan)
// UPDATE: Menambahkan 'project_id' dalam input
const createTicket = async (req, res) => {
    const userId = req.user.id;
    // Ambil data termasuk project_id dari body
    const { type, category, priority, subject, description, asset_id, project_id } = req.body;

    try {
        // Validasi opsional: Pastikan project dipilih jika diwajibkan
        // if (!project_id) return res.status(400).json({ message: "Kode Pembebanan (Project) wajib dipilih." });

        await pool.query(
            `INSERT INTO tickets (user_id, type, category, priority, subject, description, asset_id, project_id) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
                userId, 
                type || 'ISSUE', 
                category, 
                priority, 
                subject, 
                description, 
                asset_id || null, 
                project_id || null // Simpan Project ID
            ]
        );
        res.status(201).json({ message: "Tiket berhasil dibuat!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Lihat Tiket Saya (Karyawan)
// UPDATE: Join ke tabel projects agar User bisa lihat nama projectnya
const getMyTickets = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT t.*, p.project_name, p.project_code
            FROM tickets t
            LEFT JOIN projects p ON t.project_id = p.id
            WHERE t.user_id = $1 
            ORDER BY t.created_at DESC
        `, [req.user.id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Lihat Semua Tiket (Admin)
// UPDATE: Join ke tabel projects agar Admin tau ini beban project mana
const getAllTickets = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                t.*, 
                u.full_name, u.employee_id, u.department, u.foto_url,
                a.name AS asset_name, a.plate_number, a.type AS asset_type,
                p.project_name, p.project_code -- Ambil Info Project
            FROM tickets t
            JOIN users u ON t.user_id = u.id
            LEFT JOIN assets a ON t.asset_id = a.id
            LEFT JOIN projects p ON t.project_id = p.id -- Join Project
            ORDER BY 
                CASE WHEN t.status = 'OPEN' THEN 1 
                     WHEN t.status = 'IN_PROGRESS' THEN 2 
                     ELSE 3 
                END, 
                t.created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. Update Status & Respon (Admin)
// (Tidak ada perubahan, tapi disertakan agar file lengkap)
const processTicket = async (req, res) => {
    const { id } = req.params;
    const { status, admin_response } = req.body;

    try {
        await pool.query(
            `UPDATE tickets SET status = $1, admin_response = $2, updated_at = NOW() WHERE id = $3`,
            [status, admin_response, id]
        );
        res.json({ message: "Tiket berhasil diperbarui!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createTicket, getMyTickets, getAllTickets, processTicket };