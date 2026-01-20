const pool = require('../config/db');

// 1. AJUKAN KLAIM BARU
const createReimbursement = async (req, res) => {
    const userId = req.user.id;
    const { date, item, amount, category, description } = req.body;
    
    // Ambil file dari Multer
    const file = req.file; 
    const attachmentUrl = file ? `/uploads/${file.filename}` : null;

    try {
        // A. Ambil Departemen User dulu
        const userQ = await pool.query("SELECT department FROM users WHERE id = $1", [userId]);
        const userDept = userQ.rows[0]?.department || '-';

        // B. Insert ke Database (Menyertakan Department & Status Pending)
        await pool.query(
            `INSERT INTO reimbursements 
            (user_id, date, item, amount, category, description, attachment_url, status, department) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'Pending', $8)`,
            [userId, date, item, amount, category, description, attachmentUrl, userDept]
        );

        res.json({ message: "Klaim berhasil diajukan!" });

    } catch (error) {
        console.error("Error Create Reimbursement:", error);
        res.status(500).json({ message: "Gagal mengajukan klaim." });
    }
};

// 2. RIWAYAT SAYA
const getMyReimbursements = async (req, res) => {
    const userId = req.user.id;
    try {
        const result = await pool.query(
            "SELECT * FROM reimbursements WHERE user_id = $1 ORDER BY date DESC", 
            [userId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal ambil data." });
    }
};

// 3. STATISTIK (Total Pending & Total Paid)
const getReimbursementStats = async (req, res) => {
    const userId = req.user.id;
    try {
        const pending = await pool.query(
            "SELECT SUM(amount) as total FROM reimbursements WHERE user_id = $1 AND status = 'Pending'", 
            [userId]
        );
        const paid = await pool.query(
            "SELECT SUM(amount) as total FROM reimbursements WHERE user_id = $1 AND status = 'Approved'", 
            [userId]
        );

        res.json({
            pending_total: parseInt(pending.rows[0].total) || 0,
            paid_total: parseInt(paid.rows[0].total) || 0
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal hitung statistik." });
    }
};

// 4. UPDATE / EDIT KLAIM
const updateReimbursement = async (req, res) => {
    const { id } = req.params;
    const { date, item, amount, category, description } = req.body;
    const file = req.file;

    try {
        let query, params;
        
        // Cek apakah user upload struk baru?
        if (file) {
            const attachmentUrl = `/uploads/${file.filename}`;
            query = `UPDATE reimbursements 
                     SET date=$1, item=$2, amount=$3, category=$4, description=$5, attachment_url=$6 
                     WHERE id=$7`;
            params = [date, item, amount, category, description, attachmentUrl, id];
        } else {
            query = `UPDATE reimbursements 
                     SET date=$1, item=$2, amount=$3, category=$4, description=$5 
                     WHERE id=$6`;
            params = [date, item, amount, category, description, id];
        }

        await pool.query(query, params);
        res.json({ message: "Data klaim berhasil diperbarui!" });

    } catch (error) {
        console.error("Error Update Reimbursement:", error);
        res.status(500).json({ message: "Gagal update data." });
    }
};

module.exports = { 
    createReimbursement, 
    getMyReimbursements, 
    getReimbursementStats, 
    updateReimbursement 
};