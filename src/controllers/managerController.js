const pool = require('../config/db');

const getManagerStats = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        // 1. Total Karyawan
        const totalEmp = await pool.query(`SELECT COUNT(*) FROM users WHERE role = 'Employee'`);

        // 2. Approval Pending (Cuti & Lembur)
        const pendingCuti = await pool.query(`SELECT COUNT(*) FROM leave_requests WHERE approval_status = 'Pending'`);
        
        // 3. Yang Terlambat Hari Ini
        const lateToday = await pool.query(`SELECT COUNT(*) FROM attendance_logs WHERE date = $1 AND status = 'Late'`, [today]);

        // 4. Yang Tidak Masuk (Absent) - Asumsi sederhana: Jumlah Karyawan - Jumlah Absen Masuk
        const totalAbsen = await pool.query(`SELECT COUNT(*) FROM attendance_logs WHERE date = $1`, [today]);
        const absentCount = parseInt(totalEmp.rows[0].count) - parseInt(totalAbsen.rows[0].count);

        res.json({
            total_employees: totalEmp.rows[0].count,
            pending_approvals: parseInt(pendingCuti.rows[0].count),
            late_today: lateToday.rows[0].count,
            absent_today: absentCount > 0 ? absentCount : 0
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error Manager Stats" });
    }
};

module.exports = { getManagerStats };