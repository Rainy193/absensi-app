const pool = require('../config/db');

// 1. AMBIL DAFTAR RUANGAN
const getRooms = async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM meeting_rooms ORDER BY id");
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: "Gagal ambil data ruangan" });
    }
};

// 2. AMBIL JADWAL MEETING (Semua Booking)
const getBookings = async (req, res) => {
    try {
        // Join dengan user untuk tahu siapa yang booking
        const query = `
            SELECT b.*, r.name as room_name, r.color_code, u.full_name as employee_name
            FROM bookings b
            JOIN meeting_rooms r ON b.room_id = r.id
            JOIN users u ON b.user_id = u.id
            WHERE b.status = 'Confirmed'
            ORDER BY b.date DESC, b.start_time ASC
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: "Gagal ambil jadwal" });
    }
};

// 3. BOOKING BARU (Dengan Cek Bentrok)
const createBooking = async (req, res) => {
    const userId = req.user.id;
    const { room_id, title, date, start_time, end_time } = req.body;

    try {
        // A. Validasi Waktu
        if (start_time >= end_time) {
            return res.status(400).json({ message: "Jam selesai harus lebih besar dari jam mulai" });
        }

        // B. Cek Bentrok (Overlapping)
        // Logika: Cari booking di Ruang Sama & Tanggal Sama, dimana jamnya tumpang tindih
        const conflictCheck = await pool.query(
            `SELECT * FROM bookings 
             WHERE room_id = $1 
             AND date = $2 
             AND status = 'Confirmed'
             AND (
                (start_time <= $3 AND end_time > $3) OR  -- Mulai di tengah meeting orang lain
                (start_time < $4 AND end_time >= $4) OR  -- Selesai di tengah meeting orang lain
                (start_time >= $3 AND end_time <= $4)    -- Meeting orang lain ada di dalam meeting kita
             )`,
            [room_id, date, start_time, end_time]
        );

        if (conflictCheck.rows.length > 0) {
            return res.status(400).json({ message: "Jadwal bentrok! Sudah ada meeting di jam tersebut." });
        }

        // C. Simpan
        await pool.query(
            `INSERT INTO bookings (user_id, room_id, title, date, start_time, end_time) 
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [userId, room_id, title, date, start_time, end_time]
        );

        res.json({ message: "Booking berhasil!" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal booking ruangan" });
    }
};

// 4. BATALKAN BOOKING (Hanya pemilik yang bisa)
const cancelBooking = async (req, res) => {
    const userId = req.user.id;
    const { id } = req.params;

    try {
        const result = await pool.query(
            "UPDATE bookings SET status = 'Cancelled' WHERE id = $1 AND user_id = $2 RETURNING *",
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(403).json({ message: "Anda tidak berhak membatalkan meeting ini." });
        }

        res.json({ message: "Booking dibatalkan." });
    } catch (error) {
        res.status(500).json({ message: "Gagal batal." });
    }
};

module.exports = { getRooms, getBookings, createBooking, cancelBooking };