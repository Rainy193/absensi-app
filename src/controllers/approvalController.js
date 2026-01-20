const pool = require('../config/db');

// 1. AMBIL SEMUA REQUEST PENDING (CUTI + LEMBUR + REIMBURSE)
const getPendingRequests = async (req, res) => {
  try {
    console.log("--- DEBUG: Fetching All Approvals ---");

    // A. QUERY CUTI (Leaves)
    // Ditambahkan: u.nik, u.department, u.role
   const leaveQuery = `
      SELECT 
        l.id, 
        u.full_name, 
        u.nik, 
        u.department, 
        u.role,
        'Cuti' as category, 
        l.type as title, 
        l.duration, -- Ambil durasi pengajuan saat ini
        TO_CHAR(l.start_date, 'DD Mon YYYY') as date_info, 
        l.status, 
        l.reason, 
        l.attachment_url,
        -- SUBQUERY: Hitung Sisa Cuti Tahunan (12 - Total Approved)
        (12 - (
            SELECT COALESCE(SUM(lr.duration), 0)
            FROM leave_requests lr
            WHERE lr.user_id = u.id 
            AND lr.status = 'Approved' 
            AND lr.type = 'Cuti Tahunan'
        )) as leave_balance
      FROM leave_requests l
      JOIN users u ON l.user_id = u.id
      WHERE TRIM(l.status) ILIKE 'Pending' OR TRIM(l.status) ILIKE 'Menunggu'
    `;

    // B. QUERY LEMBUR (Overtime)
    // Ditambahkan: u.nik, u.department, u.role
    const overtimeQuery = `
      SELECT 
        o.id, 
        u.full_name, 
        u.nik, 
        u.department, 
        u.role,
        'Lembur' as category, 
        'Overtime Request' as title, 
        TO_CHAR(o.date, 'DD Mon YYYY') as date_info, 
        o.status, 
        o.reason, 
        o.attachment_url
      FROM overtime_requests o
      JOIN users u ON o.user_id = u.id
      WHERE TRIM(o.status) ILIKE 'Pending' OR TRIM(o.status) ILIKE 'Menunggu'
    `;

    // C. QUERY REIMBURSEMENT
    // Ditambahkan: u.nik, u.department, u.role
    const reimburseQuery = `
      SELECT 
        r.id, 
        u.full_name, 
        u.nik, 
        u.department, 
        u.role,
        'Reimbursement' as category, 
        CONCAT('Rp ', TO_CHAR(r.amount, 'FM999,999,999')) as title, -- Format uang biar rapi
        TO_CHAR(r.date, 'DD Mon YYYY') as date_info, 
        r.status, 
        r.description as reason, 
        r.attachment_url
      FROM reimbursements r
      JOIN users u ON r.user_id = u.id
      WHERE TRIM(r.status) ILIKE 'Pending' OR TRIM(r.status) ILIKE 'Menunggu'
    `;

    // Jalankan semua query secara paralel (Lebih cepat)
    const [leaves, overtimes, reimbursements] = await Promise.all([
        pool.query(leaveQuery),
        pool.query(overtimeQuery),
        pool.query(reimburseQuery)
    ]);

    // Gabungkan ketiga hasil array menjadi satu list
    const allRequests = [
        ...leaves.rows, 
        ...overtimes.rows, 
        ...reimbursements.rows
    ];
    
    // Opsional: Urutkan berdasarkan ID atau tanggal jika perlu (di sini default urutan DB)
    res.json(allRequests);

  } catch (error) {
    console.error("Error Get Approvals:", error);
    res.status(500).json({ message: "Gagal mengambil data approval" });
  }
};

// 2. AKSI APPROVE / REJECT
const actionRequest = async (req, res) => {
    // Tambahkan 'comment' di body request
    const { id, category, action, comment } = req.body; 
    
    try {
        let table = '';
        
        // Mapping kategori ke nama tabel database
        if (category === 'Cuti') table = 'leave_requests';
        else if (category === 'Lembur') table = 'overtime_requests';
        else if (category === 'Reimbursement') table = 'reimbursements';
        else return res.status(400).json({ message: "Kategori tidak valid" });

        // Validasi Action
        let statusStr = '';
        if (action === 'Approve') statusStr = 'Approved';
        else if (action === 'Reject') statusStr = 'Rejected';
        else return res.status(400).json({ message: "Action tidak valid" });

        console.log(`Updating ${table} ID ${id} to ${statusStr}. Note: ${comment}`);

        // QUERY UPDATE: Tambahkan update kolom hr_note
        // $1 = status, $2 = hr_note, $3 = id
        const query = `UPDATE ${table} SET status = $1, hr_note = $2 WHERE id = $3`;
        
        // Kirim comment (atau string kosong jika tidak ada)
        await pool.query(query, [statusStr, comment || '', id]);

        res.json({ message: `Request berhasil di-${action}` });

    } catch (error) {
        console.error("Error Action:", error);
        res.status(500).json({ message: "Gagal memproses request" });
    }
};

module.exports = { getPendingRequests, actionRequest };