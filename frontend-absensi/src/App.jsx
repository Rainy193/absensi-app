import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import ScrollToTop from './components/ScrollToTop';

// --- IMPORT PAGES (UMUM / KARYAWAN) ---
import Login from "./Login";
import Dashboard from "./Dashboard";
import Attendance from "./Attendance";     
import Overtime from "./Overtime";         
import Leaves from "./Leaves";             
import Reimbursement from "./Reimbursement"; 
import Profile from "./Profile";           
import MyPayslips from "./MyPayslips";     
import Assets from "./Assets";
import Tickets from "./Tickets";

// --- IMPORT PAGES (KHUSUS HR) ---
import EmployeeList from "./pages/hr/EmployeeList";
import Approvals from "./pages/hr/Approvals";
import RecapAttendance from "./pages/hr/RecapAttendance";
import ManageEvents from "./pages/hr/ManageEvents";
import DepartmentList from "./pages/hr/DepartmentList";
import CreatePayslip from "./pages/hr/CreatePayslip"; 
import Projects from "./pages/admin/Projects"; // Pastikan nama file aslinya benar (Project.jsx atau Projects.jsx)

import ManageAccess from "./pages/admin/ManageAccess";

// Import Components
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <Router>
      
      <ScrollToTop /> 

      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<Login />} />

        {/* Private Routes (Harus Login) */}
        <Route element={<PrivateRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            
            {/* --- Modul Karyawan --- */}
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/overtime" element={<Overtime />} />
            <Route path="/leaves" element={<Leaves />} />
            <Route path="/reimbursement" element={<Reimbursement />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/tickets" element={<Tickets />} />
            
            {/* Route Slip Gaji Saya (Baru) */}
            <Route path="/my-payslips" element={<MyPayslips />} />

            {/* --- Modul HR / Admin --- */}
            <Route path="/hr/employees" element={<EmployeeList />} />
            <Route path="/hr/approvals" element={<Approvals />} />
            <Route path="/hr/attendance-recap" element={<RecapAttendance />} />
            <Route path="/hr/events" element={<ManageEvents />} />
            
            {/* PERBAIKAN DISINI: Ubah path jadi lowercase dan plural agar sama dengan Sidebar */}
            <Route path="/admin/projects" element={<Projects />} />
            
            {/* Route Input Gaji (Baru) */}
            <Route path="/hr/payroll/create" element={<CreatePayslip />} />

            {/* Route Departemen */}
            <Route path="/departments" element={<DepartmentList />} /> 
            <Route path="/assets" element={<Assets />} />
            <Route path="/admin/access-control" element={<ManageAccess />} />
        </Route>

        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;