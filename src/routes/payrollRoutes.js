const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payrollController');

// PENTING: Import verifyPermission dari middleware yang baru kita update
const { verifyToken, verifyPermission } = require('../middleware/authMiddleware');

// ==================================================================
// ROUTE GAJI (PAYROLL) DENGAN SISTEM IZIN BARU (SUPER ADMIN READY)
// ==================================================================

// 1. LIHAT SEMUA GAJI (Untuk Menu: "Data Karyawan Lain" & "Kelola Data Gaji")
// Izin: 'view_all_payrolls' (Dimiliki HR & Super Admin)
router.get('/all', verifyToken, verifyPermission('view_all_payrolls'), payrollController.getAllPayrolls);

// 2. LIHAT GAJI SENDIRI (Untuk Menu: "Slip Gaji Saya")
// Izin: 'view_own_payslip' (Dimiliki Semua Karyawan)
router.get('/my-history', verifyToken, verifyPermission('view_own_payslip'), payrollController.getMyPayrollHistory);

// 3. AMBIL DATA KARYAWAN (Dipakai saat HR mau Input Gaji - Dropdown nama)
// Izin: 'create_payroll' (Hanya user yang boleh input gaji yang butuh ini)
router.get('/employees', verifyToken, verifyPermission('create_payroll'), payrollController.getEmployeesForPayroll);

// 4. INPUT GAJI BARU
// Izin: 'create_payroll' (HR & Super Admin)
router.post('/create', verifyToken, verifyPermission('create_payroll'), payrollController.createPayroll);

// 5. HAPUS SLIP GAJI (Jika ada kesalahan input fatal)
// Izin: 'manage_payrolls' (Biasanya Super Admin atau Manager HR)
router.delete('/:id', verifyToken, verifyPermission('manage_payrolls'), payrollController.deletePayroll);

// 6. EDIT SLIP GAJI (Koreksi angka salah)
// Izin: 'manage_payrolls'
router.put('/:id', verifyToken, verifyPermission('manage_payrolls'), payrollController.updatePayroll);

module.exports = router;