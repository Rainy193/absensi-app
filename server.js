const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer'); 
const path = require('path');     
const fs = require('fs');        

// --- IMPORT MIDDLEWARE (PERBAIKAN) ---
// Kita gunakan destructuring agar langsung dapat fungsinya
const { verifyToken, verifyHR } = require('./src/middleware/authMiddleware');

// --- IMPORT CONTROLLERS ---
const authController = require('./src/controllers/authController');
const authRoutes = require('./src/routes/authRoutes');
const attendanceController = require('./src/controllers/attendanceController');
const dashboardController = require('./src/controllers/dashboardController');
const overtimeController = require('./src/controllers/overtimeController');
const leaveController = require('./src/controllers/leaveController');
const reimbursementController = require('./src/controllers/reimbursementController');
const payrollRoutes = require('./src/routes/payrollRoutes');
const meetingController = require('./src/controllers/meetingController');
const eventController = require('./src/controllers/eventController');
const userController = require('./src/controllers/userController');
const approvalController = require('./src/controllers/approvalController');
const departmentController = require('./src/controllers/departmentController');
const adminRoutes = require('./src/routes/adminRoutes');
const assetRoutes = require('./src/routes/assetRoutes');
const ticketRoutes = require('./src/routes/ticketRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const attendanceRoutes = require('./src/routes/attendanceRoutes');
const eventRoutes = require('./src/routes/eventRoutes');
const projectRoutes = require('./src/routes/projectRoutes');

// --- SETUP EXPRESS ---
const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

// --- SETUP UPLOAD ---
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'file-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });
app.use('/uploads', express.static('uploads'));
// Juga serve static files agar foto profile/lampiran bisa dibuka
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// ================= ROUTES =================

// 1. AUTH
if (!authController.login) {
    console.error("FATAL ERROR: authController.login tidak ditemukan!");
    process.exit(1);
}
app.post('/api/auth/login', authController.login);
app.get('/api/users', verifyToken, authController.getAllUsers);
app.get('/api/auth/me', verifyToken, authController.getMe);

// 2. Attendance
app.post('/api/attendance/clock-in', verifyToken, attendanceController.clockIn);
app.post('/api/attendance/clock-out', verifyToken, attendanceController.clockOut);
app.get('/api/attendance/history', verifyToken, attendanceController.getHistory);
app.get('/api/attendance/today', verifyToken, attendanceController.checkTodayStatus);

// 3. Dashboard (PERBAIKAN ERROR DISINI)
// Hapus route ganda. Gunakan nama fungsi yang ada di controller.
app.get('/api/dashboard/summary', verifyToken, dashboardController.getDashboardSummary); // Untuk Staff
app.get('/api/manager/stats', verifyToken, dashboardController.getManagerStats); // Untuk HR/Manager

// 4. Overtime
app.post('/api/overtime', verifyToken, upload.single('attachment'), overtimeController.createOvertime);
app.get('/api/overtime', verifyToken, overtimeController.getMyOvertime);
app.put('/api/overtime/:id', verifyToken, upload.single('attachment'), overtimeController.updateOvertime);

// 5. Cuti & Izin
app.post('/api/leaves', verifyToken, upload.single('attachment'), leaveController.applyLeave);
app.get('/api/leaves', verifyToken, leaveController.getMyLeaves);
app.get('/api/leaves/balance', verifyToken, leaveController.getLeaveBalance);
app.put('/api/leaves/:id', verifyToken, upload.single('attachment'), leaveController.updateLeave);

// 6. Reimbursement
app.post('/api/reimbursements', verifyToken, upload.single('attachment'), reimbursementController.createReimbursement);
app.get('/api/reimbursements', verifyToken, reimbursementController.getMyReimbursements);
app.get('/api/reimbursements/stats', verifyToken, reimbursementController.getReimbursementStats);
app.put('/api/reimbursements/:id', verifyToken, upload.single('attachment'), reimbursementController.updateReimbursement);

// 7. Slip Gaji
app.use('/api/payroll', payrollRoutes);

// 8. Meeting Rooms
app.get('/api/meeting/rooms', verifyToken, meetingController.getRooms);
app.get('/api/meeting/bookings', verifyToken, meetingController.getBookings);
app.post('/api/meeting/book', verifyToken, meetingController.createBooking);
app.put('/api/meeting/cancel/:id', verifyToken, meetingController.cancelBooking);

// 9. Events
app.get('/api/events', verifyToken, eventController.getEvents);
app.post('/api/events', verifyToken, eventController.createEvent); 
app.post('/api/events/join', verifyToken, eventController.joinEvent); 
app.delete('/api/events/:id', verifyToken, eventController.deleteEvent); 
app.get('/api/events/:id/participants', verifyToken, eventController.getEventParticipants);

// 10. Profile & Manajemen User (HR)
app.put('/api/users/profile', verifyToken, upload.single('foto'), userController.updateProfile);
app.put('/api/users/change-password', verifyToken, userController.changePassword);

// HR ROUTES
app.get('/api/hr/employees', verifyToken, userController.getAllEmployees);
app.post('/api/hr/employees', verifyToken, userController.createEmployee);
app.put('/api/hr/employees/:id', verifyToken, userController.updateUser); 
app.delete('/api/hr/employees/:id', verifyToken, userController.deleteUser); 
app.patch('/api/hr/employees/:id/status', verifyToken, userController.toggleStatus); 

// HR Approvals & Recap
app.get('/api/hr/approvals', verifyToken, approvalController.getPendingRequests);
app.post('/api/hr/approvals/action', verifyToken, approvalController.actionRequest);
app.get('/api/hr/all-leaves', verifyToken, leaveController.getAllLeaves);
app.get('/api/hr/attendance-recap', verifyToken, attendanceController.getAllAttendanceRecap);

// Route Manajemen Departemen
app.get('/api/departments', verifyToken, departmentController.getDepartments);
app.post('/api/departments', verifyToken, departmentController.addDepartment);
app.delete('/api/departments/:id', verifyToken, departmentController.deleteDepartment)

app.use('/api/admin', adminRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/ticket-categories', categoryRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/auth', authRoutes);

// Jalankan Server
app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});