const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

// 1. AJUKAN CUTI (Create Leave)
const applyLeave = async (req, res) => {
    const userId = req.user.id;
    // req.body dari FormData itu string, kita perlu pastikan formatnya benar
    const { type, start_date, end_date, reason } = req.body;
    const file = req.file; 
    
    // --- VALIDASI LAMPIRAN (SURAT SAKIT) ---
    // Hanya 'Sakit' yang WAJIB ada file. Yang lain opsional.
    if (type === 'Sakit' && !file) {
        return res.status(400).json({ message: "Wajib melampirkan surat dokter jika Sakit." });
    }

    const attachmentUrl = file ? `/uploads/${file.filename}` : null;

    try {
        // A. Ambil Departemen User dulu
        const userQ = await pool.query("SELECT department FROM users WHERE id = $1", [userId]);
        // Default ke strip (-) jika user belum punya department
        const userDept = userQ.rows[0]?.department || '-'; 

        // B. Hitung Durasi (Termasuk hari libur, logika sederhana)
        const start = new Date(start_date);
        const end = new Date(end_date);
        const diffTime = Math.abs(end - start);
        const duration = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 agar inklusif

        // C. Insert ke Database (Sertakan Department)
        // Pastikan tabel leave_requests Anda sudah punya kolom 'department'
        const query = `
            INSERT INTO leave_requests (
                user_id, type, start_date, end_date, duration, reason, attachment_url, status, department
            ) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'Pending', $8)
            RETURNING *
        `;

        await pool.query(query, [userId, type, start_date, end_date, duration, reason, attachmentUrl, userDept]);

        res.json({ message: "Pengajuan cuti berhasil dikirim!" });

    } catch (error) {
        console.error("Error Apply Leave:", error);
        res.status(500).json({ message: "Gagal mengajukan cuti." });
    }
};

// 2. RIWAYAT CUTI SAYA
const getMyLeaves = async (req, res) => {
    const userId = req.user.id;
    try {
        const result = await pool.query(
            "SELECT * FROM leave_requests WHERE user_id = $1 ORDER BY created_at DESC", 
            [userId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal ambil data riwayat." });
    }
};

// 3. HITUNG SALDO CUTI (BALANCE)
const getLeaveBalance = async (req, res) => {
    const userId = req.user.id;
    const TOTAL_QUOTA = 12; // Default jatah tahunan

    try {
        // Hitung total hari yang SUDAH DISETUJUI (Approved) khusus 'Cuti Tahunan'
        const result = await pool.query(
            `SELECT SUM(duration) as used 
             FROM leave_requests 
             WHERE user_id = $1 AND status = 'Approved' AND type = 'Cuti Tahunan'`,
            [userId]
        );

        const used = parseInt(result.rows[0].used) || 0;
        const remaining = TOTAL_QUOTA - used;

        res.json({ quota: TOTAL_QUOTA, used, remaining });
    } catch (error) {
        console.error("Error Leave Balance:", error);
        res.status(500).json({ message: "Gagal hitung saldo." });
    }
};

// 4. UPDATE / EDIT CUTI
const updateLeave = async (req, res) => {
    const { id } = req.params;
    const { type, start_date, end_date, reason } = req.body;
    const file = req.file;

    try {
        // Hitung ulang durasi
        const start = new Date(start_date);
        const end = new Date(end_date);
        const diffTime = Math.abs(end - start);
        const duration = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        let query, params;
        
        // Cek apakah user upload file baru?
        if (file) {
            const attachmentUrl = `/uploads/${file.filename}`;
            query = `
                UPDATE leave_requests 
                SET type=$1, start_date=$2, end_date=$3, duration=$4, reason=$5, attachment_url=$6 
                WHERE id=$7
            `;
            params = [type, start_date, end_date, duration, reason, attachmentUrl, id];
        } else {
            // Jika tidak ada file baru, attachment_url jangan diubah (tetap file lama)
            query = `
                UPDATE leave_requests 
                SET type=$1, start_date=$2, end_date=$3, duration=$4, reason=$5 
                WHERE id=$6
            `;
            params = [type, start_date, end_date, duration, reason, id];
        }

        await pool.query(query, params);
        res.json({ message: "Data cuti berhasil diperbarui!" });

    } catch (error) {
        console.error("Error Update Leave:", error);
        res.status(500).json({ message: "Gagal update data." });
    }
};

// 5. GET ALL LEAVES (Untuk HR/Admin)
const getAllLeaves = async (req, res) => {
    try {
        // JOIN tabel users agar kita tahu Nama, NIK, dan Dept si pengaju
        // PERBAIKAN: Menggunakan nama tabel yang benar 'leave_requests'
        const query = `
            SELECT 
                l.id, 
                u.full_name as name, 
                u.nik,
                u.department, -- Ambil dept dari user saat ini (jika l.department kosong)
                l.type, 
                TO_CHAR(l.start_date, 'YYYY-MM-DD') as start_date, 
                TO_CHAR(l.end_date, 'YYYY-MM-DD') as end_date, 
                l.duration,
                l.reason, 
                l.status,
                l.attachment_url,
                l.created_at
            FROM leave_requests l
            JOIN users u ON l.user_id = u.id
            ORDER BY l.created_at DESC
        `;
        
        const result = await pool.query(query);
        res.json(result.rows);

    } catch (error) {
        console.error("Error Get All Leaves:", error);
        res.status(500).json({ message: "Gagal mengambil data semua cuti." });
    }
};

module.exports = { 
    applyLeave, 
    getMyLeaves, 
    getLeaveBalance, 
    updateLeave, 
    getAllLeaves 
};