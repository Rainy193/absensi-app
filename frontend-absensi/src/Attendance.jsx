import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import api from "./api/axiosInstance"; 
import Swal from 'sweetalert2'; 
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faMapMarkerAlt, faHistory, faCheckCircle, faSignOutAlt, 
  faSpinner, faCalendarAlt, faClock, faBullhorn, faCalendarDay, 
  faInfoCircle, faFilter, faFileCsv, faChartPie, faVideo, faBuilding, faSearch
} from '@fortawesome/free-solid-svg-icons';

// --- HELPER JARAK ---
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; 
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const Attendance = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // STATE DASHBOARD
  const [todayStatus, setTodayStatus] = useState(null); 
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ total: 0, late: 0, onTime: 0 });

  // STATE FILTER REKAP
  const [dateRange, setDateRange] = useState({
      start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0], 
      end: new Date().toISOString().split('T')[0] 
  });

  // STATE KEGIATAN
  const [activeTab, setActiveTab] = useState('daily'); 
  const [events, setEvents] = useState([]);
  const [loadingEvent, setLoadingEvent] = useState(false);

  // KOORDINAT KANTOR
  const OFFICE_LAT = -1.272452; 
  const OFFICE_LNG = 116.832462;
  const MAX_DISTANCE_METERS = 100;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    fetchData(); 
    if (activeTab === 'event') fetchEvents();
    return () => clearInterval(timer);
  }, [activeTab]);

  useEffect(() => {
      if (activeTab === 'daily') {
          fetchHistoryRecap();
      }
  }, [dateRange, activeTab]);

  // --- API CALLS ---
  const fetchData = async () => {
    try {
      const todayRes = await api.get("/attendance/today");
      setTodayStatus(todayRes.data || null); 
    } catch (error) { console.error("Gagal load status:", error); } finally { setLoading(false); }
  };

  const fetchHistoryRecap = async () => {
      try {
          const res = await api.get(`/attendance/history?start_date=${dateRange.start}&end_date=${dateRange.end}`);
          const data = res.data || [];
          setHistory(data);
          let lateCount = 0;
          let onTimeCount = 0;
          data.forEach(log => { if (log.status === 'Late') lateCount++; else onTimeCount++; });
          setStats({ total: data.length, late: lateCount, onTime: onTimeCount });
      } catch (error) { console.error("Gagal load rekap:", error); }
  };

  const fetchEvents = async () => {
      setLoadingEvent(true);
      try {
          const res = await api.get('/events');
          setEvents(res.data);
      } catch (error) { console.error(error); } finally { setLoadingEvent(false); }
  };

  // --- ACTIONS ---
  const handleClockIn = async () => {
    if (loading) return; 
    if (!navigator.geolocation) return Swal.fire("Error", "Browser tidak support GPS.", "error");
    Swal.fire({ title: 'Mendeteksi Lokasi...', didOpen: () => Swal.showLoading() });
    navigator.geolocation.getCurrentPosition(async (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        const distance = calculateDistance(userLat, userLng, OFFICE_LAT, OFFICE_LNG);
        if (distance > MAX_DISTANCE_METERS) {
            Swal.fire({ icon: 'error', title: 'Di Luar Jangkauan', text: `Jarak: ${Math.round(distance)}m. Max: ${MAX_DISTANCE_METERS}m.` });
            return;
        }
        try {
            await api.post('/attendance/clock-in', { latitude: userLat, longitude: userLng });
            Swal.fire('Berhasil', 'Absen masuk tercatat!', 'success');
            fetchData(); fetchHistoryRecap(); 
        } catch (error) { Swal.fire('Gagal', error.response?.data?.message || 'Gagal absen', 'error'); }
    }, () => Swal.fire("Gagal GPS", "Pastikan GPS aktif.", "error"), { enableHighAccuracy: true });
  };

  const handleClockOut = async () => {
    try {
      Swal.fire({ title: 'Memproses...', didOpen: () => Swal.showLoading() });
      await api.post("/attendance/clock-out");
      Swal.fire("Selesai", "Hati-hati di jalan!", "success");
      fetchData(); fetchHistoryRecap();
    } catch (error) { Swal.fire("Gagal", "Gagal absen pulang", "error"); }
  };

  const handleJoinEvent = async (eventId) => {
      try {
          Swal.fire({ title: 'Memproses...', didOpen: () => Swal.showLoading() });
          await api.post('/events/join', { event_id: eventId });
          Swal.fire('Terdaftar!', 'Berhasil absen kegiatan.', 'success');
          fetchEvents(); 
      } catch (error) { Swal.fire('Gagal', error.response?.data?.message, 'error'); }
  };

  const downloadCSV = () => {
      if (history.length === 0) return Swal.fire("Info", "Tidak ada data untuk didownload.", "info");
      const headers = ["Tanggal,Jam Masuk,Jam Pulang,Status,Catatan"];
      const rows = history.map(item => `"${formatDateIndo(item.date)}","${formatJamDB(item.clock_in_time)}","${formatJamDB(item.clock_out_time)}","${item.status}","${item.notes || ''}"`);
      const csvContent = headers.concat(rows).join("\n");
      const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Laporan_Absensi_Saya_${dateRange.start}_${dateRange.end}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  // --- HELPERS ---
  const getEventStatus = (ev) => {
    const now = new Date();
    const nowZero = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const eventDate = new Date(ev.date);
    const eventDateZero = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
    if (ev.is_joined) return 'joined'; 
    if (nowZero.getTime() === eventDateZero.getTime()) return 'started';   
    if (eventDateZero > nowZero) return 'upcoming'; 
    return 'past'; 
  };

  const formatJamDB = (timeStr) => timeStr ? (typeof timeStr === 'string' && timeStr.includes(':') ? timeStr.substring(0, 5) : new Date(timeStr).toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'})) : "-";
  const formatDateIndo = (date) => new Date(date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  if (loading && activeTab === 'daily' && !todayStatus) return <div className="flex h-screen items-center justify-center bg-gray-50"><FontAwesomeIcon icon={faSpinner} spin className="text-3xl text-indigo-600"/></div>;

  return (
    <div className="flex bg-gray-50 min-h-screen font-sans text-gray-800">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-4 md:p-8 mt-16 md:mt-0 transition-all duration-300 relative z-10">
        
        {/* HEADER & TABS */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard Presensi</h1>
                <p className="text-gray-500 mt-1">Absen harian dan laporan kinerja Anda.</p>
            </div>
            
            <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-100 flex">
                <button onClick={() => setActiveTab('daily')} className={`px-5 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'daily' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>
                    <FontAwesomeIcon icon={faClock} /> Presensi Saya
                </button>
                <button onClick={() => setActiveTab('event')} className={`px-5 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'event' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>
                    <FontAwesomeIcon icon={faBullhorn} /> Kegiatan
                </button>
            </div>
        </div>

        {/* TAB 1: ABSENSI HARIAN (LOGIC LAMA) */}
        {activeTab === 'daily' && (
            <div className="animate-fadeIn space-y-8">
                {/* 1. HERO ABSEN */}
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
                    <div className="relative z-10 p-8 flex flex-col items-center text-center bg-gradient-to-b from-white via-white to-transparent pb-32">
                         <div className="mb-4">
                            {!todayStatus ? <span className="bg-gray-100 text-gray-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-gray-200">● Belum Absen</span>
                            : !todayStatus.clock_out_time ? <span className="bg-red-50 text-red-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-red-100 animate-pulse">● Sedang Bekerja</span>
                            : <span className="bg-green-50 text-green-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-green-100">● Selesai</span>}
                        </div>
                        <div className="mb-2">
                            <span className="text-7xl lg:text-9xl font-black tracking-tighter text-gray-900 drop-shadow-sm">
                                {currentTime.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit', timeZone: 'Asia/Makassar' })}
                            </span>
                            <span className="text-2xl text-gray-400 ml-2 font-bold">WITA</span>
                        </div>
                        <p className="text-gray-500 font-medium text-lg mb-8">{formatDateIndo(currentTime)}</p>

                        <div className="w-full max-w-md">
                            {!todayStatus ? (
                                <button onClick={handleClockIn} className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-2xl font-bold text-xl shadow-2xl transition transform hover:-translate-y-1 flex justify-center items-center">
                                    <FontAwesomeIcon icon={faCheckCircle} className="mr-3"/> CHECK IN
                                </button>
                            ) : !todayStatus.clock_out_time ? (
                                <button onClick={handleClockOut} className="w-full py-4 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl font-bold text-xl shadow-2xl transition transform hover:-translate-y-1 flex justify-center items-center">
                                    <FontAwesomeIcon icon={faSignOutAlt} className="mr-3"/> CHECK OUT
                                </button>
                            ) : (
                                 <div className="w-full py-4 bg-green-50 text-green-700 rounded-2xl font-bold text-lg border border-green-200">Pekerjaan Selesai 👋</div>
                            )}
                        </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-64 z-0">
                        <iframe className="w-full h-full object-cover" frameBorder="0" scrolling="no" src={`https://www.openstreetmap.org/export/embed.html?bbox=${OFFICE_LNG-0.005}%2C${OFFICE_LAT-0.003}%2C${OFFICE_LNG+0.005}%2C${OFFICE_LAT+0.003}&layer=mapnik&marker=${OFFICE_LAT}%2C${OFFICE_LNG}`} style={{ filter: 'grayscale(100%) invert(100%) contrast(90%) brightness(95%) hue-rotate(180deg)', opacity: 0.8 }}></iframe>
                        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-white to-transparent"></div>
                    </div>
                </div>

                {/* 2. STATS & FILTER (UPDATE DESIGN) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Filter Card Modern */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-center">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm">
                                <FontAwesomeIcon icon={faFilter} />
                            </div>
                            Filter Rekap
                        </h3>
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block ml-1">Mulai</label>
                                    <div className="relative">
                                        <input 
                                            type="date" 
                                            className="w-full p-2.5 pl-9 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 ring-indigo-500 outline-none text-sm font-bold text-gray-700 transition" 
                                            value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} 
                                        />
                                        <FontAwesomeIcon icon={faCalendarAlt} className="absolute left-3 top-3 text-gray-400 text-xs pointer-events-none"/>
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block ml-1">Sampai</label>
                                    <div className="relative">
                                        <input 
                                            type="date" 
                                            className="w-full p-2.5 pl-9 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 ring-indigo-500 outline-none text-sm font-bold text-gray-700 transition" 
                                            value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} 
                                        />
                                        <FontAwesomeIcon icon={faCalendarAlt} className="absolute left-3 top-3 text-gray-400 text-xs pointer-events-none"/>
                                    </div>
                                </div>
                            </div>
                            <button 
                                onClick={fetchHistoryRecap} 
                                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 text-sm transition transform active:scale-95 flex justify-center items-center gap-2"
                            >
                                <FontAwesomeIcon icon={faSearch} /> Terapkan Filter
                            </button>
                        </div>
                    </div>

                    {/* Stats Card */}
                    <div className="lg:col-span-2 bg-indigo-900 text-white p-6 rounded-3xl shadow-lg flex flex-col justify-between relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="font-bold text-indigo-200 mb-1">Ringkasan Kehadiran</h3>
                            <p className="text-xs opacity-60 mb-6">Periode: {dateRange.start} s/d {dateRange.end}</p>
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-sm"><p className="text-3xl font-black">{stats.total}</p><p className="text-xs font-bold uppercase text-indigo-200">Total Hadir</p></div>
                                <div className="bg-green-500/20 p-3 rounded-2xl backdrop-blur-sm border border-green-500/30"><p className="text-3xl font-black text-green-300">{stats.onTime}</p><p className="text-xs font-bold uppercase text-green-100">Tepat Waktu</p></div>
                                <div className="bg-red-500/20 p-3 rounded-2xl backdrop-blur-sm border border-red-500/30"><p className="text-3xl font-black text-red-300">{stats.late}</p><p className="text-xs font-bold uppercase text-red-100">Terlambat</p></div>
                            </div>
                        </div>
                        <FontAwesomeIcon icon={faChartPie} className="absolute -right-5 -bottom-5 text-9xl text-white/5" />
                    </div>
                </div>

                {/* 3. TABEL DATA */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                        <h3 className="font-bold text-lg text-gray-800">Detail Riwayat</h3>
                        <button onClick={downloadCSV} className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-green-700 shadow-lg shadow-green-100">
                            <FontAwesomeIcon icon={faFileCsv}/> Download Laporan
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-gray-400 text-xs uppercase border-b border-gray-100 bg-gray-50/50">
                                    <th className="py-4 px-4 font-semibold first:rounded-tl-xl">Tanggal</th>
                                    <th className="py-4 px-4 font-semibold">Jam Masuk</th>
                                    <th className="py-4 px-4 font-semibold">Jam Pulang</th>
                                    <th className="py-4 px-4 font-semibold text-right last:rounded-tr-xl">Status</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {history.length === 0 ? (
                                     <tr><td colSpan="4" className="py-10 text-center text-gray-400 italic">Tidak ada data pada periode ini.</td></tr>
                                ) : (
                                    history.map((log, index) => (
                                        <tr key={index} className="border-b border-gray-50 hover:bg-gray-50">
                                            <td className="py-4 px-4 font-medium text-gray-700">{formatDateIndo(log.date)}</td>
                                            <td className="py-4 px-4 text-blue-600 font-bold font-mono">{formatJamDB(log.clock_in_time)}</td>
                                            <td className="py-4 px-4 text-gray-500 font-mono">{formatJamDB(log.clock_out_time)}</td>
                                            <td className="py-4 px-4 text-right">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${log.status === 'Late' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-600 border-green-100'}`}>{log.status || 'Hadir'}</span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}

        {/* TAB 2: KEGIATAN (RE-DESIGN YANG LEBIH BAGUS) */}
        {activeTab === 'event' && (
            <div className="animate-fadeIn">
                <div className="grid grid-cols-1 gap-6">
                    {loadingEvent ? <p className="text-center text-gray-400 py-10"><FontAwesomeIcon icon={faSpinner} spin/> Memuat acara...</p> 
                    : events.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                            <FontAwesomeIcon icon={faCalendarDay} className="text-4xl text-gray-300 mb-3"/>
                            <p className="text-gray-400">Tidak ada kegiatan aktif saat ini.</p>
                        </div>
                    ) : (
                        events.map(ev => {
                            const status = getEventStatus(ev);
                            return (
                                <div key={ev.id} className="bg-white rounded-3xl shadow-lg shadow-indigo-100/50 border border-indigo-50 overflow-hidden flex flex-col md:flex-row transition hover:-translate-y-1 hover:shadow-xl">
                                    
                                    {/* Bagian Kiri: Tanggal & Waktu */}
                                    <div className="bg-gradient-to-br from-indigo-600 to-blue-500 text-white p-6 md:w-48 flex flex-col justify-center items-center text-center relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-full h-full bg-white opacity-10 transform rotate-12 scale-150"></div>
                                        <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">{new Date(ev.date).toLocaleString('default', { month: 'long' })}</p>
                                        <p className="text-5xl font-black mb-1">{new Date(ev.date).getDate()}</p>
                                        <p className="text-sm font-medium opacity-90">{new Date(ev.date).getFullYear()}</p>
                                        <div className="mt-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                            <FontAwesomeIcon icon={faClock} /> {ev.time.substring(0,5)} WIB
                                        </div>
                                    </div>

                                    {/* Bagian Tengah: Detail Event */}
                                    <div className="p-6 flex-1 flex flex-col justify-center">
                                        <div className="flex flex-wrap items-center gap-2 mb-3">
                                            {status === 'started' && <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded border border-green-200 uppercase tracking-wide animate-pulse">Sedang Berlangsung</span>}
                                            {status === 'upcoming' && <span className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-1 rounded border border-yellow-200 uppercase tracking-wide">Akan Datang</span>}
                                            {status === 'joined' && <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-1 rounded border border-blue-200 uppercase tracking-wide">Terdaftar</span>}
                                            
                                            <span className="text-gray-400 text-xs flex items-center gap-1">
                                                <FontAwesomeIcon icon={ev.location.toLowerCase().includes('zoom') ? faVideo : faBuilding} /> {ev.location}
                                            </span>
                                        </div>
                                        
                                        <h3 className="text-xl font-extrabold text-gray-800 mb-2">{ev.title}</h3>
                                        <p className="text-gray-500 text-sm leading-relaxed">{ev.description || "Tidak ada deskripsi tambahan untuk kegiatan ini."}</p>
                                    </div>

                                    {/* Bagian Kanan: Tombol Aksi */}
                                    <div className="p-6 bg-gray-50 flex items-center justify-center md:w-48 border-t md:border-t-0 md:border-l border-gray-100">
                                        {status === 'joined' ? (
                                            <button disabled className="w-full py-3 bg-green-100 text-green-700 rounded-xl font-bold cursor-default flex flex-col items-center justify-center gap-1 border border-green-200">
                                                <FontAwesomeIcon icon={faCheckCircle} className="text-2xl"/>
                                                <span className="text-xs">Sudah Hadir</span>
                                            </button>
                                        ) : status === 'started' ? (
                                            <button onClick={() => handleJoinEvent(ev.id)} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 transition transform active:scale-95 flex flex-col items-center justify-center gap-1">
                                                <FontAwesomeIcon icon={faCheckCircle} className="text-2xl"/>
                                                <span className="text-xs">Isi Kehadiran</span>
                                            </button>
                                        ) : (
                                            <button disabled className="w-full py-3 bg-gray-200 text-gray-400 rounded-xl font-bold cursor-not-allowed border border-gray-300 flex flex-col items-center justify-center gap-1">
                                                <FontAwesomeIcon icon={faClock} className="text-2xl"/>
                                                <span className="text-xs">{status === 'upcoming' ? 'Belum Dibuka' : 'Selesai'}</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
                
                {/* Info Box */}
                <div className="mt-8 flex items-start gap-4 p-5 bg-blue-50 text-blue-800 rounded-2xl text-sm border border-blue-100 shadow-sm">
                    <div className="bg-white p-2 rounded-full text-blue-500 shadow-sm">
                        <FontAwesomeIcon icon={faInfoCircle} className="text-lg"/>
                    </div>
                    <div>
                        <p className="font-bold text-blue-900 mb-1">Catatan Penting</p>
                        <p className="opacity-90">Tombol "Isi Kehadiran" hanya akan aktif pada <strong>Hari Pelaksanaan</strong> kegiatan tersebut. Pastikan Anda melakukan absensi tepat waktu.</p>
                    </div>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default Attendance;