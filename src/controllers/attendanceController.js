const pool = require('../config/db');

// 1. Clock In (Masuk) - VERSI WITA
const clockIn = async (req, res) => {
    const { latitude, longitude, photo } = req.body; 
    const userId = req.user.id;
    const JAM_MASUK_KANTOR = "08:15"; // Batas Terlambat

    try {
        const now = new Date();
        const witaString = now.toLocaleString("en-US", { timeZone: "Asia/Makassar" });
        const dateWita = new Date(witaString);

        const year = dateWita.getFullYear();
        const month = String(dateWita.getMonth() + 1).padStart(2, '0');
        const day = String(dateWita.getDate()).padStart(2, '0');
        const today = `${year}-${month}-${day}`;
        const jamSekarang = dateWita.toLocaleTimeString('en-GB', { hour12: false });

        // Auto-close absensi kemarin yang lupa clock-out
        await pool.query(
            `UPDATE attendance_logs SET clock_out_time = '17:00:00', notes = 'Auto-closed by System' 
             WHERE user_id = $1 AND clock_out_time IS NULL AND date < $2`,
            [userId, today]
        );

        // Cek Duplikat Hari Ini
        const check = await pool.query("SELECT * FROM attendance_logs WHERE user_id = $1 AND date = $2", [userId, today]);
        if (check.rows.length > 0) return res.status(400).json({ message: "Anda sudah absen masuk hari ini." });

        // Logika Hitung Keterlambatan
        const deadline = new Date(dateWita.getTime());
        const [jam, menit] = JAM_MASUK_KANTOR.split(':');
        deadline.setHours(jam, menit, 0, 0);

        let statusAbsen = 'On Time';
        let catatan = '';

        if (dateWita > deadline) {
            statusAbsen = 'Late';
            const diffMs = dateWita - deadline; 
            const diffMins = Math.floor(diffMs / 60000);
            catatan = `Terlambat ${diffMins} menit`;
        }

        const result = await pool.query(
            `INSERT INTO attendance_logs (user_id, date, clock_in_time, status, latitude, longitude, photo_url, notes) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [userId, today, jamSekarang, statusAbsen, latitude, longitude, photo, catatan]
        );

        res.json({ message: statusAbsen === 'Late' ? "Absen tercatat (Terlambat)" : "Absen Masuk Berhasil!", data: result.rows[0] });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
};

// 2. Clock Out (Pulang)
const clockOut = async (req, res) => {
    const userId = req.user.id;
    try {
        const now = new Date();
        const witaString = now.toLocaleString("en-US", { timeZone: "Asia/Makassar" });
        const dateWita = new Date(witaString);
        
        const year = dateWita.getFullYear();
        const month = String(dateWita.getMonth() + 1).padStart(2, '0');
        const day = String(dateWita.getDate()).padStart(2, '0');
        const today = `${year}-${month}-${day}`;
        const jamPulang = dateWita.toLocaleTimeString('en-GB', { hour12: false });

        const result = await pool.query(
            `UPDATE attendance_logs SET clock_out_time = $1 WHERE user_id = $2 AND date = $3 AND clock_out_time IS NULL RETURNING *`,
            [jamPulang, userId, today]
        );

        if (result.rowCount === 0) return res.status(400).json({ message: "Belum absen masuk atau sudah pulang." });
        res.json({ message: "Absen Pulang Berhasil!", data: result.rows[0] });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
};

// 3. Get History (Riwayat User - UPDATE: SUPPORT FILTER)
const getHistory = async (req, res) => {
    const userId = req.user.id;
    const { start_date, end_date } = req.query; // Menerima filter tanggal

    try {
        let query = `SELECT * FROM attendance_logs WHERE user_id = $1`;
        const params = [userId];

        // Jika ada filter tanggal, tambahkan kondisi WHERE
        if (start_date && end_date) {
            query += ` AND date BETWEEN $2 AND $3`;
            params.push(start_date, end_date);
        }

        query += ` ORDER BY date DESC`;

        // Limit default jika tidak ada filter (agar load awal cepat)
        if (!start_date) {
            query += ` LIMIT 30`;
        }

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal mengambil riwayat" });
    }
};

// 4. Check Today Status
const checkTodayStatus = async (req, res) => {
    const userId = req.user.id;
    // Format tanggal WITA untuk pencarian DB
    const now = new Date();
    const witaString = now.toLocaleString("en-US", { timeZone: "Asia/Makassar" });
    const dateWita = new Date(witaString);
    const year = dateWita.getFullYear();
    const month = String(dateWita.getMonth() + 1).padStart(2, '0');
    const day = String(dateWita.getDate()).padStart(2, '0');
    const today = `${year}-${month}-${day}`;
    
    try {
        const result = await pool.query("SELECT * FROM attendance_logs WHERE user_id = $1 AND date = $2", [userId, today]);
        res.json(result.rows.length > 0 ? result.rows[0] : null);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error checking status" });
    }
};

// 5. Rekap Absensi (Untuk HR Admin - Opsional disimpan di sini)
const getAllAttendanceRecap = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        if (!start_date || !end_date) return res.status(400).json({ message: "Pilih tanggal mulai dan selesai." });

        const query = `
            SELECT a.id, u.full_name, u.employee_id, TO_CHAR(a.date, 'YYYY-MM-DD') as date_clean,
            TO_CHAR(a.clock_in_time, 'HH24:MI') as time_in, TO_CHAR(a.clock_out_time, 'HH24:MI') as time_out,
            a.status, a.notes 
            FROM attendance_logs a JOIN users u ON a.user_id = u.id 
            WHERE a.date BETWEEN $1 AND $2 ORDER BY a.date DESC, u.full_name ASC
        `;
        const result = await pool.query(query, [start_date, end_date]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: "Gagal ambil rekap." });
    }
};

module.exports = { clockIn, clockOut, getHistory, checkTodayStatus, getAllAttendanceRecap };