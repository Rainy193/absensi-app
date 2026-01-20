const pool = require('../config/db');

// 1. LIHAT EVENT (Hybrid)
const getEvents = async (req, res) => {
    const userId = req.user.id; 
    try {
        const query = `
            SELECT e.*, 
            CASE WHEN ea.id IS NOT NULL THEN true ELSE false END as is_joined
            FROM events e
            LEFT JOIN event_attendance ea ON e.id = ea.event_id AND ea.user_id = $1
            WHERE e.date >= CURRENT_DATE 
            ORDER BY e.date ASC, e.time ASC
        `;
        const result = await pool.query(query, [userId]);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal mengambil data event." });
    }
};

// 2. KARYAWAN ABSEN KEGIATAN (JOIN) - DENGAN VALIDASI
const joinEvent = async (req, res) => {
    const userId = req.user.id;
    const { event_id } = req.body;

    try {
        // A. Cek Event-nya dulu
        const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [event_id]);
        if (eventResult.rows.length === 0) {
            return res.status(404).json({ message: "Kegiatan tidak ditemukan." });
        }

        const event = eventResult.rows[0];
        
        // B. Validasi Tanggal (Hanya boleh absen di Hari H)
        // Kita bandingkan string tanggal YYYY-MM-DD
        const todayStr = new Date().toISOString().split('T')[0];
        const eventDateStr = new Date(event.date).toISOString().split('T')[0];

        // Jika tanggal server != tanggal event, tolak.
        // (Opsional: Hapus blok if ini jika ingin membolehkan absen kapan saja)
        if (todayStr !== eventDateStr) {
             return res.status(400).json({ message: "Absensi hanya dibuka pada hari pelaksanaan kegiatan." });
        }

        // C. Proses Absen
        await pool.query(
            "INSERT INTO event_attendance (user_id, event_id, joined_at) VALUES ($1, $2, NOW())",
            [userId, event_id]
        );
        res.json({ message: "Berhasil absen kegiatan!" });

    } catch (error) {
        console.error(error);
        if (error.code === '23505') {
            return res.status(400).json({ message: "Anda sudah absen di kegiatan ini." });
        }
        res.status(500).json({ message: "Gagal memproses absen kegiatan." });
    }
};

// 3. TAMBAH EVENT (Khusus HR)
const createEvent = async (req, res) => {
    const { title, date, time, location } = req.body;
    try {
        await pool.query(
            "INSERT INTO events (title, date, time, location) VALUES ($1, $2, $3, $4)",
            [title, date, time, location]
        );
        res.json({ message: "Pengumuman berhasil dibuat!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal membuat event." });
    }
};

// 4. HAPUS EVENT (Khusus HR)
const deleteEvent = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query("DELETE FROM events WHERE id = $1", [id]);
        res.json({ message: "Pengumuman dihapus." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal menghapus event." });
    }
};

// 5. LIHAT PESERTA
const getEventParticipants = async (req, res) => {
    const { id } = req.params;
    try {
        const query = `
            SELECT u.full_name, u.foto_url, TO_CHAR(ea.joined_at, 'HH24:MI') as join_time
            FROM event_attendance ea
            JOIN users u ON ea.user_id = u.id
            WHERE ea.event_id = $1
            ORDER BY ea.joined_at ASC
        `;
        const result = await pool.query(query, [id]);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal mengambil peserta." });
    }
};

const getAllEventsList = async (req, res) => {
    try {
        // Ambil ID, Judul, dan Tanggal untuk dropdown
        const result = await pool.query("SELECT id, title, TO_CHAR(date, 'DD Mon YYYY') as formatted_date FROM events ORDER BY date DESC");
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal mengambil daftar event." });
    }
};

// [BARU] 2. Rekap Peserta Berdasarkan ID Event
const getEventAttendees = async (req, res) => {
    try {
        const { event_id } = req.params; // Kita ambil dari URL params

        const query = `
            SELECT 
                e.title as event_name,
                TO_CHAR(e.date, 'DD Mon YYYY') as event_date,
                e.location,
                u.full_name,
                u.employee_id,
                TO_CHAR(ea.joined_at, 'HH24:MI') as join_time
            FROM event_attendance ea
            JOIN events e ON ea.event_id = e.id
            JOIN users u ON ea.user_id = u.id
            WHERE e.id = $1
            ORDER BY u.full_name ASC
        `;

        const result = await pool.query(query, [event_id]);
        res.json(result.rows);

    } catch (error) {
        console.error("Error Event Recap:", error);
        res.status(500).json({ message: "Gagal mengambil rekap event." });
    }
};

// JANGAN LUPA UPDATE EXPORT
module.exports = { 
    getEvents, 
    createEvent, 
    deleteEvent, 
    joinEvent, 
    getEventParticipants,
    getAllEventsList,   // <--- Baru
    getEventAttendees   // <--- Baru
};