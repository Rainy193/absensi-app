const pool = require('../config/db');

// ==========================================
// 1. DASHBOARD SUMMARY (Untuk User Biasa / Staff)
// ==========================================
const getDashboardSummary = async (req, res) => {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    try {
        // 1. Data Absen Hari Ini
        const absenToday = await pool.query(
            `SELECT * FROM attendance_logs WHERE user_id = $1 AND date = $2`,
            [userId, today]
        );

        // 2. Sisa Cuti (Hardcode 12 - Approved)
        const totalQuota = 12;
        const usedLeave = await pool.query(
            `SELECT SUM(duration) as used FROM leave_requests 
             WHERE user_id = $1 AND status = 'Approved' AND type = 'Cuti Tahunan'`,
            [userId]
        );
        const usedDays = parseInt(usedLeave.rows[0].used) || 0;
        const sisaCuti = totalQuota - usedDays;

        // 3. Status Klaim Terakhir
        const klaimDB = await pool.query(
            `SELECT status FROM reimbursements WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
            [userId]
        );
        const statusKlaim = klaimDB.rows.length > 0 ? klaimDB.rows[0].status : "Belum Ada";

        // 4. Aktivitas Terakhir (Log Pribadi 5 Terakhir)
        const recentLogs = await pool.query(
            `SELECT * FROM attendance_logs WHERE user_id = $1 ORDER BY date DESC LIMIT 5`,
            [userId]
        );

        res.json({
            attendance: absenToday.rows[0] || null,
            leave_balance: sisaCuti,
            status_klaim: statusKlaim,
            recent_logs: recentLogs.rows
        });

    } catch (error) {
        console.error("Error Dashboard Summary:", error);
        res.status(500).json({ message: "Server Error Dashboard Summary" });
    }
};

// ==========================================
// 2. MANAGER STATS (Untuk Dashboard HR/Admin)
// ==========================================
const getManagerStats = async (req, res) => {
    const today = new Date().toISOString().split('T')[0];

    try {
        // 1. Summary Cards
        const totalEmp = await pool.query(`SELECT COUNT(*) FROM users WHERE role != 'HR'`); // Exclude HR
        
        const attendanceStats = await pool.query(
            `SELECT 
                COUNT(*) FILTER (WHERE status = 'Late') as late,
                COUNT(*) FILTER (WHERE status = 'On Time') as on_time
             FROM attendance_logs WHERE date = $1`,
            [today]
        );

        // Hitung total pending (Cuti + Lembur)
        const pendingRequests = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM leave_requests WHERE status = 'Pending') + 
                (SELECT COUNT(*) FROM overtime_requests WHERE status = 'Pending') as total
        `);

        // 2. [CHART] Tren Kehadiran 7 Hari Terakhir
        const trendQuery = `
            SELECT 
                TO_CHAR(date, 'DD Mon') as short_date,
                COUNT(*) FILTER (WHERE status = 'On Time') as on_time,
                COUNT(*) FILTER (WHERE status = 'Late') as late
            FROM attendance_logs
            WHERE date > CURRENT_DATE - INTERVAL '7 days'
            GROUP BY date
            ORDER BY date ASC
        `;
        const trendRes = await pool.query(trendQuery);

        // 3. [CHART] Distribusi Tipe Cuti (Approved)
        const leaveDistQuery = `
            SELECT type as name, COUNT(*) as value 
            FROM leave_requests 
            WHERE status = 'Approved' 
            GROUP BY type
        `;
        const leaveRes = await pool.query(leaveDistQuery);

        // 4. Tabel: Siapa yang Cuti Hari Ini?
        const whoIsAwayQuery = `
            SELECT u.full_name, l.type, l.end_date 
            FROM leave_requests l
            JOIN users u ON l.user_id = u.id
            WHERE l.status = 'Approved' 
            AND CURRENT_DATE BETWEEN l.start_date AND l.end_date
            LIMIT 5
        `;
        const awayRes = await pool.query(whoIsAwayQuery);

        // 5. Tabel: Siapa yang Telat Hari Ini?
        const lateList = await pool.query(
            `SELECT u.full_name, u.foto_url, a.clock_in_time 
             FROM attendance_logs a
             JOIN users u ON a.user_id = u.id
             WHERE a.date = $1 AND a.status = 'Late' LIMIT 5`,
            [today]
        );

        res.json({
            summary: {
                total_employees: parseInt(totalEmp.rows[0].count),
                present_today: parseInt(attendanceStats.rows[0].on_time) + parseInt(attendanceStats.rows[0].late),
                late_today: parseInt(attendanceStats.rows[0].late),
                pending_approvals: parseInt(pendingRequests.rows[0].total)
            },
            chart_trend: trendRes.rows,
            chart_leave: leaveRes.rows,
            late_employees_list: lateList.rows,
            who_is_away: awayRes.rows
        });

    } catch (error) {
        console.error("Error Manager Stats:", error);
        res.status(500).json({ message: "Server Error Manager Stats" });
    }
};

// Export harus sesuai nama fungsi
module.exports = { getDashboardSummary, getManagerStats };