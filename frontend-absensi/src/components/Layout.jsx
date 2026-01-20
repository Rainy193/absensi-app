import React from "react";
import { Outlet } from "react-router-dom"; // Outlet adalah tempat konten halaman (Dashboard, dll) muncul
import Sidebar from "./Sidebar";

const Layout = () => {
  return (
    <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800 selection:bg-indigo-100 relative">
      
      {/* Sidebar dipanggil DI SINI SAJA, tidak perlu di setiap halaman */}
      <Sidebar />

      {/* KONFIGURASI MARGIN UTAMA (Diatur sekali untuk semua halaman) */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 mt-16 md:mt-0 transition-all duration-300 relative z-10">
        
        {/* Outlet ini akan otomatis diganti dengan Dashboard/Attendance/dll sesuai route */}
        <Outlet />
        
      </main>
    </div>
  );
};

export default Layout;