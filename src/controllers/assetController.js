const pool = require('../config/db');

// --- BAGIAN 1: MANAJEMEN ASET (ADMIN) ---

// Get Semua Aset
const getAllAssets = async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM assets ORDER BY id DESC");
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Tambah Aset Baru (UPDATE: Tambah category & is_borrowable)
const createAsset = async (req, res) => {
    // type: 'KENDARAAN' atau 'BARANG' (Untuk menentukan field input)
    // category: 'IT', 'OPERATION', 'HSE', 'KENDARAAN', 'UMUM' (Untuk pengelompokan)
    const { name, type, category, plate_number, color, brand, serial_number, is_borrowable } = req.body;
    
    try {
        await pool.query(
            `INSERT INTO assets (name, type, category, plate_number, color, brand, serial_number, is_borrowable) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [name, type, category, plate_number, color, brand, serial_number, is_borrowable]
        );
        res.status(201).json({ message: "Aset berhasil ditambahkan!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Aset (UPDATE: Tambah category & is_borrowable)
const updateAsset = async (req, res) => {
    const { id } = req.params;
    const { name, type, category, plate_number, color, brand, serial_number, is_borrowable } = req.body;
    
    try {
        await pool.query(
            `UPDATE assets 
             SET name = $1, type = $2, category = $3, plate_number = $4, color = $5, brand = $6, serial_number = $7, is_borrowable = $8
             WHERE id = $9`,
            [name, type, category, plate_number, color, brand, serial_number, is_borrowable, id]
        );
        res.json({ message: "Data aset berhasil diperbarui!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Hapus Aset
const deleteAsset = async (req, res) => {
    try {
        await pool.query("DELETE FROM assets WHERE id = $1", [req.params.id]);
        res.json({ message: "Aset dihapus." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- BAGIAN 2: PEMINJAMAN (USER & ADMIN) ---

// Ajukan Peminjaman (User)
const createRequest = async (req, res) => {
    const userId = req.user.id; 
    const { asset_id, request_date, request_time, reason } = req.body;

    try {
        // Cek dulu apakah aset boleh dipinjam
        const assetCheck = await pool.query("SELECT is_borrowable, status FROM assets WHERE id = $1", [asset_id]);
        if (assetCheck.rows.length === 0) return res.status(404).json({ message: "Aset tidak ditemukan" });
        
        if (!assetCheck.rows[0].is_borrowable) {
            return res.status(400).json({ message: "Aset ini tidak dapat dipinjam (Arsip/Notes Only)." });
        }
        if (assetCheck.rows[0].status !== 'AVAILABLE') {
            return res.status(400).json({ message: "Aset sedang tidak tersedia." });
        }

        await pool.query(
            `INSERT INTO asset_requests (user_id, asset_id, request_date, request_time, reason) 
             VALUES ($1, $2, $3, $4, $5)`,
            [userId, asset_id, request_date, request_time || null, reason]
        );
        res.status(201).json({ message: "Permintaan peminjaman dikirim." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Lihat Request Saya (User)
const getMyRequests = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT r.*, a.name as asset_name, a.type, a.category, a.plate_number 
            FROM asset_requests r
            JOIN assets a ON r.asset_id = a.id
            WHERE r.user_id = $1
            ORDER BY r.id DESC
        `, [req.user.id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Lihat Semua Request (Admin)
const getAllRequests = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT r.*, 
                   u.full_name, u.employee_id, u.department,
                   a.name as asset_name, a.type, a.category, a.plate_number
            FROM asset_requests r
            JOIN users u ON r.user_id = u.id
            JOIN assets a ON r.asset_id = a.id
            ORDER BY r.created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Approve/Reject/Return (Admin)
const updateRequestStatus = async (req, res) => {
    const { id } = req.params;
    const { status, admin_note } = req.body; 

    try {
        await pool.query(
            `UPDATE asset_requests SET status = $1, admin_note = $2 WHERE id = $3`,
            [status, admin_note, id]
        );

        const reqData = await pool.query("SELECT asset_id FROM asset_requests WHERE id = $1", [id]);
        const assetId = reqData.rows[0].asset_id;

        let assetStatus = 'AVAILABLE';
        if (status === 'APPROVED') assetStatus = 'BORROWED';

        await pool.query("UPDATE assets SET status = $1 WHERE id = $2", [assetStatus, assetId]);

        res.json({ message: `Status berhasil diubah menjadi ${status}` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getBorrowedAssets = async (req, res) => {
    try {
        const query = `
            SELECT 
                a.id AS asset_id, a.name AS asset_name, a.type, a.category, a.plate_number,
                u.full_name AS borrower_name, u.department,
                r.request_date, r.return_date
            FROM asset_requests r
            JOIN assets a ON r.asset_id = a.id
            JOIN users u ON r.user_id = u.id
            WHERE r.status = 'APPROVED'
            ORDER BY r.request_date ASC
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllAssets, createAsset, deleteAsset, getBorrowedAssets, updateAsset,
    createRequest, getMyRequests, getAllRequests, updateRequestStatus
};