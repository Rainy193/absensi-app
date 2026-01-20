const pool = require('../config/db');

// 1. CREATE PAYROLL (HR INPUT)
const createPayroll = async (req, res) => {
    const { 
        user_id, month, year, 
        basic_salary, allowance_transport, allowance_meal, allowance_other,
        deduction_tax, deduction_insurance, deduction_other 
    } = req.body;

    try {
        // Validasi
        if (!user_id || !month || !year) {
            return res.status(400).json({ message: "Data karyawan dan periode wajib diisi." });
        }

        // Hitung Total Bersih di Backend (Validasi Server-Side)
        const income = Number(basic_salary || 0) + Number(allowance_transport || 0) + Number(allowance_meal || 0) + Number(allowance_other || 0);
        const outcome = Number(deduction_tax || 0) + Number(deduction_insurance || 0) + Number(deduction_other || 0);
        const net_salary = income - outcome;

        const query = `
            INSERT INTO payrolls (
                user_id, month, year, 
                basic_salary, allowance_transport, allowance_meal, allowance_other,
                deduction_tax, deduction_insurance, deduction_other, 
                net_salary, status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'Paid')
            RETURNING *
        `;

        const values = [
            user_id, month, year,
            basic_salary || 0, allowance_transport || 0, allowance_meal || 0, allowance_other || 0,
            deduction_tax || 0, deduction_insurance || 0, deduction_other || 0,
            net_salary
        ];

        await pool.query(query, values);
        res.status(201).json({ message: "Slip gaji berhasil dibuat & diterbitkan!" });

    } catch (error) {
        console.error("Error Create Payroll:", error);
        res.status(500).json({ message: "Gagal membuat slip gaji." });
    }
};

// 2. GET EMPLOYEES (Untuk Dropdown HR saat input)
const getEmployeesForPayroll = async (req, res) => {
    try {
        // PERBAIKAN: Hapus "WHERE is_active = true" jika kolom tersebut belum ada
        // Kita ambil semua user kecuali Super Admin (opsional)
        const query = `
            SELECT id, full_name, employee_id, role, department 
            FROM users 
            ORDER BY full_name ASC
        `;
        
        const result = await pool.query(query);
        
        console.log("Data Karyawan Ditemukan:", result.rows.length); // Debugging di terminal
        res.json(result.rows);
    } catch (error) {
        console.error("Error Get Employees:", error.message); // Agar error terlihat jelas
        res.status(500).json({ message: "Gagal mengambil data karyawan." });
    }
};

// 3. GET MY PAYROLL HISTORY (Untuk Karyawan melihat gajinya sendiri)
const getMyPayrollHistory = async (req, res) => {
    const userId = req.user.id;
    try {
        // Tambahkan JOIN users agar department juga terambil (untuk konsistensi)
        const query = `
            SELECT p.*, u.full_name, u.employee_id, u.department 
            FROM payrolls p
            JOIN users u ON p.user_id = u.id
            WHERE p.user_id = $1 
            ORDER BY p.id DESC
        `;
        const result = await pool.query(query, [userId]);
        res.json(result.rows);
    } catch (error) {
        console.error("Error Get Payrolls:", error);
        res.status(500).json({ message: "Gagal mengambil data gaji." });
    }
};

// 4. GET ALL PAYROLLS (ADMIN ONLY)
const getAllPayrolls = async (req, res) => {
    try {
        // Tambahkan u.department di SELECT
        const query = `
            SELECT p.*, u.full_name, u.employee_id, u.role, u.department 
            FROM payrolls p
            JOIN users u ON p.user_id = u.id
            ORDER BY p.id DESC
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (error) {
        console.error("Error Get All Payrolls:", error);
        res.status(500).json({ message: "Gagal mengambil data gaji." });
    }
};

// 5. DELETE PAYROLL
const deletePayroll = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query("DELETE FROM payrolls WHERE id = $1", [id]);
        res.json({ message: "Data gaji berhasil dihapus." });
    } catch (error) {
        console.error("Error Delete:", error);
        res.status(500).json({ message: "Gagal menghapus data." });
    }
};

// 6. UPDATE PAYROLL
const updatePayroll = async (req, res) => {
    const { id } = req.params;
    const { 
        basic_salary, allowance_transport, allowance_meal, allowance_other,
        deduction_tax, deduction_insurance, deduction_other 
    } = req.body;

    try {
        // Hitung ulang Net Salary di server
        const income = Number(basic_salary) + Number(allowance_transport) + Number(allowance_meal) + Number(allowance_other);
        const outcome = Number(deduction_tax) + Number(deduction_insurance) + Number(deduction_other);
        const net_salary = income - outcome;

        const query = `
            UPDATE payrolls SET 
                basic_salary=$1, allowance_transport=$2, allowance_meal=$3, allowance_other=$4,
                deduction_tax=$5, deduction_insurance=$6, deduction_other=$7, 
                net_salary=$8
            WHERE id=$9
        `;
        
        await pool.query(query, [
            basic_salary, allowance_transport, allowance_meal, allowance_other,
            deduction_tax, deduction_insurance, deduction_other, 
            net_salary, id
        ]);

        res.json({ message: "Data gaji berhasil diperbarui." });
    } catch (error) {
        console.error("Error Update:", error);
        res.status(500).json({ message: "Gagal update data." });
    }
};

// Update Export
module.exports = { 
    createPayroll, 
    getEmployeesForPayroll, 
    getMyPayrollHistory,
    getAllPayrolls, // Baru
    deletePayroll,  // Baru
    updatePayroll   // Baru
};