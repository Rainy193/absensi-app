import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./components/Sidebar"; // Pastikan path import benar (../)
import api from "./api/axiosInstance"; 

// Import Recharts
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCalendarAlt, faMoneyBillWave, faVideo, faBell, faClock, faUsers, faBriefcase, 
  faSpinner, faMapMarkerAlt, faCheckCircle, 
  faExclamationTriangle, faFileSignature, faPlaneDeparture, faUserTie 
} from '@fortawesome/free-solid-svg-icons';

// Warna Chart
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);

  // State Data
  const [personalData, setPersonalData] = useState({
    attendance: null, leave_balance: 0, status_klaim: "-", recent_logs: []
  });

  // State Manager
  const [managerData, setManagerData] = useState({
    summary: { total_employees: 0, present_today: 0, late_today: 0, pending_approvals: 0 },
    chart_trend: [],
    chart_leave: [],
    late_employees_list: [],
    who_is_away: []
  });

  const [events, setEvents] = useState([]);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) { navigate("/login"); return; }
    setUser(JSON.parse(userData));

    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [navigate]);

  useEffect(() => {
    if (user) fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // --- LOGIKA UTAMA PERBAIKAN ---
  // Kita buat fungsi cek role yang lebih fleksibel
  const isManagerRole = () => {
    if (!user || !user.role) return false;
    const role = user.role.toUpperCase(); // Ubah ke huruf besar semua biar aman
    return role === 'HR' || role === 'MANAGER' || role === 'SUPER ADMIN';
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // 1. Selalu ambil data personal (karena HR juga punya absen sendiri)
      const personalRes = await api.get("/dashboard/summary");
      setPersonalData(personalRes.data);

      // Dummy Events
      setEvents([
        { id: 1, title: 'Rapat Evaluasi Bulanan', date: new Date().toISOString(), time: '14:00', location: 'R. Meeting 1' },
      ]);

      // 2. Jika Role adalah HR/Manager, ambil data statistik kantor
      if (isManagerRole()) {
        const managerRes = await api.get("/manager/stats");
        setManagerData(managerRes.data);
      }

    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date) => date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const formatDate = (date) => date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const isCheckedIn = personalData.attendance !== null;
  const isCheckedOut = personalData.attendance?.clock_out_time !== null;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
         <FontAwesomeIcon icon={faSpinner} spin className="text-3xl text-indigo-600 mr-3" />
         <p className="text-gray-500 font-medium">Memuat Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex bg-gray-50 min-h-screen font-sans text-gray-800">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-4 md:p-8 mt-16 md:mt-0 bg-gray-50/50">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">{formatDate(currentTime)}</p>
            <h2 className="text-2xl font-extrabold text-gray-900">
                Halo, {user?.name || 'User'}! 👋
                {isManagerRole() && <span className="ml-2 text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full align-middle">Manager View</span>}
            </h2>
          </div>
          <div className="flex items-center gap-4">
             <button className="relative p-2 text-gray-400 hover:text-indigo-600 transition">
                <FontAwesomeIcon icon={faBell} className="text-xl"/>
                {isManagerRole() && managerData.summary.pending_approvals > 0 && (
                   <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                )}
             </button>
             <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-200 ${isManagerRole() ? 'bg-gradient-to-br from-indigo-500 to-purple-600' : 'bg-blue-600'}`}>
               {user?.name?.charAt(0) || 'U'}
             </div>
          </div>
        </header>

        {/* --- SWITCH TAMPILAN BERDASARKAN ROLE --- */}
        {isManagerRole() ? (
            <ManagerView 
                data={managerData} 
                navigate={navigate} 
            />
        ) : (
            <EmployeeView 
                personalData={personalData} 
                currentTime={currentTime} 
                isCheckedIn={isCheckedIn} 
                isCheckedOut={isCheckedOut}
                navigate={navigate}
                formatTime={formatTime}
                events={events}
            />
        )}
      </main>
    </div>
  );
}

// ==========================================
// 1. TAMPILAN MANAGER (HR DASHBOARD)
// ==========================================
const ManagerView = ({ data, navigate }) => {
    // Pastikan data tidak undefined sebelum di-destructure
    const summary = data?.summary || { total_employees: 0, present_today: 0, late_today: 0, pending_approvals: 0 };
    const chart_trend = data?.chart_trend || [];
    const chart_leave = data?.chart_leave || [];
    const late_employees_list = data?.late_employees_list || [];
    const who_is_away = data?.who_is_away || [];

    return (
        <div className="space-y-6 animate-fadeIn">
            
            {/* ROW 1: STATS CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    icon={faUsers} color="bg-blue-500" 
                    title="Total Pegawai" value={summary.total_employees} sub="Orang"
                />
                <StatCard 
                    icon={faCheckCircle} color="bg-green-500" 
                    title="Hadir Hari Ini" value={summary.present_today} sub="Orang"
                />
                <StatCard 
                    icon={faExclamationTriangle} color="bg-red-500" 
                    title="Terlambat" value={summary.late_today} sub="Orang"
                    alert={summary.late_today > 0}
                />
                <div onClick={() => navigate('/hr/approvals')} className="cursor-pointer transform hover:-translate-y-1 transition">
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-2xl shadow-lg shadow-indigo-200 text-white relative overflow-hidden">
                        <div className="absolute right-0 top-0 w-24 h-24 bg-white opacity-10 rounded-full -mr-5 -mt-5"></div>
                        <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider mb-1">Butuh Approval</p>
                        <div className="flex justify-between items-end">
                            <h3 className="text-3xl font-extrabold">{summary.pending_approvals}</h3>
                            <FontAwesomeIcon icon={faFileSignature} className="text-2xl opacity-80"/>
                        </div>
                        <p className="text-[10px] mt-2 bg-white/20 inline-block px-2 py-1 rounded">Klik untuk proses</p>
                    </div>
                </div>
            </div>

            {/* ROW 2: CHARTS SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 2A. Attendance Trend Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-gray-800">Tren Kehadiran (7 Hari)</h3>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500">Real-time</span>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chart_trend}>
                                <defs>
                                    <linearGradient id="colorOnTime" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorLate" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB"/>
                                <XAxis dataKey="short_date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} dy={10}/>
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}}/>
                                <RechartsTooltip 
                                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                                />
                                <Area type="monotone" dataKey="on_time" name="Tepat Waktu" stroke="#10B981" fillOpacity={1} fill="url(#colorOnTime)" />
                                <Area type="monotone" dataKey="late" name="Terlambat" stroke="#EF4444" fillOpacity={1} fill="url(#colorLate)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2B. Leave Distribution Pie Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-2">Distribusi Cuti</h3>
                    <p className="text-xs text-gray-400 mb-4">Berdasarkan data yang disetujui</p>
                    <div className="h-48 relative">
                        {chart_leave.length === 0 ? (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-300 text-sm">Belum ada data cuti</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie 
                                        data={chart_leave} 
                                        cx="50%" cy="50%" 
                                        innerRadius={60} outerRadius={80} 
                                        paddingAngle={5} 
                                        dataKey="value"
                                    >
                                        {chart_leave.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" iconSize={8} wrapperStyle={{fontSize: '12px'}}/>
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            {/* ROW 3: LISTS (Late & Who is Away) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 3A. Siapa yang Telat? */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <FontAwesomeIcon icon={faClock} className="text-red-500"/>
                            Terlambat Hari Ini
                        </h3>
                    </div>
                    <div className="p-4 space-y-3">
                        {late_employees_list.length === 0 ? (
                            <div className="text-center py-6 text-green-600 bg-green-50 rounded-xl border border-green-100 border-dashed">
                                <FontAwesomeIcon icon={faCheckCircle} className="mb-2 text-xl"/>
                                <p className="font-bold text-sm">Semua disiplin!</p>
                            </div>
                        ) : (
                            late_employees_list.map((emp, idx) => (
                                <div key={idx} className="flex justify-between items-center p-3 bg-red-50/50 rounded-xl border border-red-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-white border border-red-100 text-red-600 rounded-full flex items-center justify-center font-bold text-xs shadow-sm">
                                            {emp.full_name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm">{emp.full_name}</p>
                                            <p className="text-[10px] text-red-500 font-bold">Datang: {emp.clock_in_time ? emp.clock_in_time.slice(0,5) : '-'}</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* 3B. Siapa yang Sedang Cuti? */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <FontAwesomeIcon icon={faPlaneDeparture} className="text-blue-500"/>
                            Sedang Cuti / Izin
                        </h3>
                    </div>
                    <div className="p-4 space-y-3">
                        {who_is_away.length === 0 ? (
                            <div className="text-center py-6 text-gray-400 bg-gray-50 rounded-xl border border-gray-100 border-dashed">
                                <p className="text-sm">Semua karyawan masuk.</p>
                            </div>
                        ) : (
                            who_is_away.map((emp, idx) => (
                                <div key={idx} className="flex justify-between items-center p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-white border border-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs shadow-sm">
                                            <FontAwesomeIcon icon={faUserTie}/>
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm">{emp.full_name}</p>
                                            <p className="text-[10px] text-blue-500 font-bold uppercase">{emp.type}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] bg-white px-2 py-1 rounded border border-blue-100 text-gray-500">
                                        Sampai {new Date(emp.end_date).toLocaleDateString('id-ID', {day: 'numeric', month: 'short'})}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Component Kartu Statistik Sederhana
const StatCard = ({ icon, color, title, value, sub, alert = false }) => (
    <div className={`bg-white p-6 rounded-2xl shadow-sm border ${alert ? 'border-red-200 bg-red-50' : 'border-gray-100'}`}>
        <div className="flex justify-between items-start">
            <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${alert ? 'text-red-500' : 'text-gray-400'}`}>{title}</p>
                <h3 className={`text-3xl font-extrabold mt-1 ${alert ? 'text-red-600' : 'text-gray-800'}`}>{value}</h3>
                <p className="text-xs text-gray-400 mt-1">{sub}</p>
            </div>
            <div className={`p-3 rounded-xl text-white shadow-lg shadow-gray-200 ${color} ${alert ? 'animate-bounce' : ''}`}>
                <FontAwesomeIcon icon={icon}/>
            </div>
        </div>
    </div>
);


// ==========================================
// 2. TAMPILAN EMPLOYEE (User View)
// ==========================================
const EmployeeView = ({ personalData, currentTime, isCheckedIn, isCheckedOut, navigate, formatTime, events }) => {
    
    // Helper untuk warna status
    const getStatusColor = (status) => {
        if (status === 'Late') return 'bg-red-50 text-red-600 border-red-100';
        if (status === 'On Time') return 'bg-green-50 text-green-600 border-green-100';
        return 'bg-gray-50 text-gray-600 border-gray-100';
    };

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 animate-fadeIn">
            
            {/* --- KOLOM KIRI (UTAMA - 2/3 Layar) --- */}
            <div className="xl:col-span-2 space-y-6">
                
                {/* 1. HERO CARD: ABSENSI */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-800 p-8 text-white shadow-xl shadow-blue-200">
                    {/* Dekorasi Background */}
                    <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white opacity-10 blur-3xl"></div>
                    <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-blue-400 opacity-20 blur-2xl"></div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="text-center md:text-left">
                            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                                <div className={`h-2 w-2 rounded-full ${!isCheckedIn ? 'bg-gray-300' : isCheckedOut ? 'bg-red-400 animate-pulse' : 'bg-green-400 animate-pulse'}`}></div>
                                <span>{!isCheckedIn ? 'Belum Absen' : isCheckedOut ? 'Sudah Pulang' : 'Sedang Bekerja'}</span>
                            </div>
                            <h1 className="font-mono text-6xl font-black tracking-tighter">{formatTime(currentTime)}</h1>
                            <p className="mt-1 text-blue-100 opacity-80">Jangan lupa jaga kesehatan ya!</p>
                        </div>

                        {/* Tombol Absen Besar */}
                        <div>
                            <button 
                                onClick={() => navigate('/attendance')} 
                                className="group relative flex items-center gap-3 overflow-hidden rounded-2xl bg-white px-8 py-4 font-bold text-blue-700 shadow-lg transition hover:scale-105 active:scale-95"
                            >
                                <div className="absolute inset-0 bg-blue-50 opacity-0 transition group-hover:opacity-100"></div>
                                <FontAwesomeIcon icon={faClock} className="text-xl" />
                                <span className="text-lg relative z-10">{isCheckedIn && !isCheckedOut ? 'Absen Pulang' : 'Absen Masuk'}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. STATISTIK GRID (Cuti & Klaim) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div onClick={() => navigate('/leaves')} className="group cursor-pointer rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-orange-200 hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-400 group-hover:text-orange-500">Sisa Cuti Tahunan</p>
                                <h3 className="text-3xl font-extrabold text-gray-800">{personalData.leave_balance} <span className="text-sm font-medium text-gray-400">Hari</span></h3>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-xl text-orange-500 transition group-hover:rotate-12 group-hover:scale-110">
                                <FontAwesomeIcon icon={faCalendarAlt}/>
                            </div>
                        </div>
                    </div>

                    <div onClick={() => navigate('/reimbursement')} className="group cursor-pointer rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-green-200 hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-400 group-hover:text-green-500">Status Klaim</p>
                                <h3 className="text-xl font-bold text-gray-800">{personalData.status_klaim}</h3>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-xl text-green-500 transition group-hover:rotate-12 group-hover:scale-110">
                                <FontAwesomeIcon icon={faMoneyBillWave}/>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. TABEL RIWAYAT TERAKHIR */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="border-b border-gray-50 bg-gray-50/50 px-6 py-4 flex justify-between items-center">
                        <h3 className="text-sm font-bold text-gray-700">Aktivitas Terakhir</h3>
                        <button onClick={() => navigate('/attendance')} className="text-xs font-bold text-blue-600 hover:underline">Lihat Semua</button>
                    </div>
                    <div className="p-0">
                        {(!personalData.recent_logs || personalData.recent_logs.length === 0) ? (
                            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                                <FontAwesomeIcon icon={faClock} className="mb-2 text-2xl opacity-20"/>
                                <p className="text-xs">Belum ada riwayat absensi.</p>
                            </div>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-500">
                                    <tr>
                                        <th className="px-6 py-3">Tanggal</th>
                                        <th className="px-6 py-3">Masuk</th>
                                        <th className="px-6 py-3">Pulang</th>
                                        <th className="px-6 py-3 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {personalData.recent_logs.slice(0, 3).map((log, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50/50">
                                            <td className="px-6 py-4 font-medium text-gray-700">
                                                {new Date(log.date).toLocaleDateString('id-ID', {day:'numeric', month:'long'})}
                                            </td>
                                            <td className="px-6 py-4 text-blue-600 font-bold font-mono">
                                                {log.clock_in_time ? log.clock_in_time.substring(0,5) : '-'}
                                            </td>
                                            <td className="px-6 py-4 text-orange-600 font-bold font-mono">
                                                {log.clock_out_time ? log.clock_out_time.substring(0,5) : '-'}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className={`inline-block rounded-md px-2 py-1 text-[10px] font-bold uppercase border ${getStatusColor(log.status)}`}>
                                                    {log.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* --- KOLOM KANAN (SIDEBAR) --- */}
            <div className="space-y-6">
                
                {/* 1. SHORTCUTS */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-400">Akses Cepat</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => navigate('/leaves')} className="flex flex-col items-center justify-center gap-2 rounded-xl bg-gray-50 p-4 transition hover:bg-blue-50 hover:text-blue-600">
                            <FontAwesomeIcon icon={faFileSignature} className="text-xl"/>
                            <span className="text-xs font-bold">Izin / Sakit</span>
                        </button>
                        <button onClick={() => navigate('/reimbursement')} className="flex flex-col items-center justify-center gap-2 rounded-xl bg-gray-50 p-4 transition hover:bg-green-50 hover:text-green-600">
                            <FontAwesomeIcon icon={faMoneyBillWave} className="text-xl"/>
                            <span className="text-xs font-bold">Reimburse</span>
                        </button>
                        <button className="flex flex-col items-center justify-center gap-2 rounded-xl bg-gray-50 p-4 transition hover:bg-purple-50 hover:text-purple-600">
                            <FontAwesomeIcon icon={faVideo} className="text-xl"/>
                            <span className="text-xs font-bold">Zoom</span>
                        </button>
                        <button className="flex flex-col items-center justify-center gap-2 rounded-xl bg-gray-50 p-4 transition hover:bg-orange-50 hover:text-orange-600">
                            <FontAwesomeIcon icon={faBriefcase} className="text-xl"/>
                            <span className="text-xs font-bold">Peraturan</span>
                        </button>
                    </div>
                </div>

                {/* 2. PENGUMUMAN */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="font-bold text-gray-800">Papan Pengumuman</h3>
                        <span className="flex h-2 w-2 rounded-full bg-red-500"></span>
                    </div>
                    
                    <div className="space-y-4">
                        {events.length === 0 ? (
                            <p className="py-4 text-center text-xs text-gray-400 italic">Tidak ada pengumuman baru.</p>
                        ) : (
                            events.map((ev, i) => (
                                <div key={i} className="relative rounded-xl border border-gray-100 bg-gray-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
                                    <div className="absolute left-0 top-4 h-8 w-1 rounded-r-full bg-blue-500"></div>
                                    <div className="pl-3">
                                        <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-blue-600">{ev.time}</p>
                                        <h4 className="text-sm font-bold text-gray-800 line-clamp-2">{ev.title}</h4>
                                        <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                                            <FontAwesomeIcon icon={faMapMarkerAlt} />
                                            <span>{ev.location}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;