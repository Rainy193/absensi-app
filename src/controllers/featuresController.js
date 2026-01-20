const pool = require('../config/db');

// --- MODUL CUTI ---
const getLeaveTypes = async (req, res) => {
    const result = await pool.query('SELECT * FROM leave_types');
    res.json(result.rows);
};

const requestLeave = async (req, res) => {
    const { leave_type_id, start_date, end_date, reason } = req.body;
    try {
        await pool.query(
            `INSERT INTO leave_requests (user_id, leave_type_id, start_date, end_date, reason) 
             VALUES ($1, $2, $3, $4, $5)`,
            [req.user.id, leave_type_id, start_date, end_date, reason]
        );
        res.json({ message: "Pengajuan Cuti Berhasil!" });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

const getMyLeaves = async (req, res) => {
    const result = await pool.query(
        `SELECT lr.*, lt.name as type_name FROM leave_requests lr 
         JOIN leave_types lt ON lr.leave_type_id = lt.id 
         WHERE lr.user_id = $1 ORDER BY lr.created_at DESC`, [req.user.id]
    );
    res.json(result.rows);
};

// --- MODUL KEUANGAN (KLAIM) ---
const requestReimburse = async (req, res) => {
    const { category, amount, description } = req.body;
    try {
        await pool.query(
            `INSERT INTO reimbursements (user_id, category, amount, description, receipt_image_url) 
             VALUES ($1, $2, $3, $4, 'dummy_receipt.jpg')`,
            [req.user.id, category, amount, description]
        );
        res.json({ message: "Klaim berhasil diajukan!" });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

const getMyReimburses = async (req, res) => {
    const result = await pool.query(`SELECT * FROM reimbursements WHERE user_id = $1 ORDER BY created_at DESC`, [req.user.id]);
    res.json(result.rows);
};

// --- MODUL ASET ---
const getAssets = async (req, res) => {
    const result = await pool.query(`SELECT * FROM assets`);
    res.json(result.rows);
};

const bookAsset = async (req, res) => {
    const { asset_id, start_time, end_time, title } = req.body;
    try {
        await pool.query(
            `INSERT INTO asset_bookings (user_id, asset_id, start_time, end_time, title) 
             VALUES ($1, $2, $3, $4, $5)`,
            [req.user.id, asset_id, start_time, end_time, title]
        );
        res.json({ message: "Booking Berhasil!" });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { 
    getLeaveTypes, requestLeave, getMyLeaves, 
    requestReimburse, getMyReimburses,
    getAssets, bookAsset
};