const pool = require('../config/db');

// 1. AJUKAN LEMBUR
const createOvertime = async (req, res) => {
    const userId = req.user.id;
    const { date, start_time, end_time, reason } = req.body;
    
    // Ambil file dari Multer (jika ada)
    const file = req.file; 
    const attachmentUrl = file ? `/uploads/${file.filename}` : null;

    try {
        // A. Ambil Departemen User
        const userQ = await pool.query("SELECT department FROM users WHERE id = $1", [userId]);
        const userDept = userQ.rows[0]?.department || '-';

        // B. Hitung durasi (dalam menit)
        const start = new Date(`${date}T${start_time}`);
        const end = new Date(`${date}T${end_time}`);
        const diffMs = end - start;
        const durationMinutes = Math.floor(diffMs / 60000);

        if (durationMinutes <= 0) {
            return res.status(400).json({ message: "Jam selesai harus lebih besar dari jam mulai." });
        }

        // C. Insert ke Database (Sertakan Department)
        const result = await pool.query(
            `INSERT INTO overtime_requests 
            (user_id, date, start_time, end_time, duration, reason, attachment_url, status, department) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'Pending', $8) 
            RETURNING *`,
            [userId, date, start_time, end_time, durationMinutes, reason, attachmentUrl, userDept]
        );

        res.json({ message: "Pengajuan lembur berhasil!", data: result.rows[0] });

    } catch (error) {
        console.error("Error Create Overtime:", error);
        res.status(500).json({ message: "Gagal mengajukan lembur." });
    }
};

// 2. LIHAT RIWAYAT SAYA
const getMyOvertime = async (req, res) => {
    const userId = req.user.id;
    try {
        const result = await pool.query(
            "SELECT * FROM overtime_requests WHERE user_id = $1 ORDER BY date DESC", 
            [userId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error("Error Get Overtime:", error);
        res.status(500).json({ message: "Gagal mengambil data lembur." });
    }
};

// 3. EDIT PENGAJUAN LEMBUR
const updateOvertime = async (req, res) => {
    const { id } = req.params; 
    const { date, start_time, end_time, reason } = req.body;
    
    // Cek file baru 
    const file = req.file; 
    
    try {
        // Hitung ulang durasi
        const start = new Date(`${date}T${start_time}`);
        const end = new Date(`${date}T${end_time}`);
        const durationMinutes = Math.floor((end - start) / 60000);

        if (durationMinutes <= 0) {
            return res.status(400).json({ message: "Jam selesai harus lebih besar." });
        }

        let query, params;
        if (file) {
            const attachmentUrl = `/uploads/${file.filename}`;
            query = `UPDATE overtime_requests 
                     SET date=$1, start_time=$2, end_time=$3, duration=$4, reason=$5, attachment_url=$6 
                     WHERE id=$7 RETURNING *`;
            params = [date, start_time, end_time, durationMinutes, reason, attachmentUrl, id];
        } else {
            query = `UPDATE overtime_requests 
                     SET date=$1, start_time=$2, end_time=$3, duration=$4, reason=$5 
                     WHERE id=$6 RETURNING *`;
            params = [date, start_time, end_time, durationMinutes, reason, id];
        }

        const result = await pool.query(query, params);

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Data tidak ditemukan." });
        }

        res.json({ message: "Data lembur berhasil diperbarui!", data: result.rows[0] });

    } catch (error) {
        console.error("Error Update Overtime:", error);
        res.status(500).json({ message: "Gagal update data." });
    }
};

module.exports = { createOvertime, getMyOvertime, updateOvertime };