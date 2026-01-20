import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axiosInstance";
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx'; // Import Library Excel
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
    faFileExcel, faSearch, faCalendarAlt, faList, // Ganti faFileCsv jadi faFileExcel
    faInfoCircle, faBullhorn, faClock 
} from "@fortawesome/free-solid-svg-icons";

const RecapAttendance = () => {
    const [activeTab, setActiveTab] = useState('daily'); 
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Default Tanggal
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const [startDate, setStartDate] = useState(firstDay.toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);

    // State Event
    const [eventsList, setEventsList] = useState([]); 
    const [selectedEventId, setSelectedEventId] = useState(""); 

    useEffect(() => {
        setData([]); 
        if (activeTab === 'event') {
            fetchEventsList();
        } else {
            fetchData();
        }
    }, [activeTab]);

    const fetchEventsList = async () => {
        try {
            const res = await api.get('/events/list');
            setEventsList(res.data);
        } catch (error) {
            console.error("Gagal load list event");
        }
    };

    const fetchData = async () => {
        if (activeTab === 'event' && !selectedEventId) {
            return Swal.fire("Pilih Event", "Silakan pilih kegiatan/event terlebih dahulu.", "warning");
        }

        setLoading(true);
        setData([]); 
        try {
            let res;
            if (activeTab === 'daily') {
                res = await api.get(`/attendance/recap?start_date=${startDate}&end_date=${endDate}`);
            } else {
                res = await api.get(`/events/recap/${selectedEventId}`);
            }

            setData(res.data);
            
            if(res.data.length === 0) {
                const Toast = Swal.mixin({
                    toast: true, position: 'top-end', showConfirmButton: false, timer: 2000, timerProgressBar: true
                });
                Toast.fire({ icon: 'info', title: 'Tidak ada data ditemukan.' });
            }
        } catch (error) {
            console.error(error);
            Swal.fire("Error", "Gagal mengambil data.", "error");
        } finally {
            setLoading(false);
        }
    };

    // --- FUNGSI EXPORT EXCEL (UPDATE BARU) ---
    const exportToExcel = () => {
        if (data.length === 0) return Swal.fire("Kosong", "Tidak ada data untuk diekspor.", "warning");

        let formattedData = [];
        let fileName = "";
        let sheetName = "";

        // 1. Format Data Sesuai Tab (Biar Header Rapi)
        if (activeTab === 'daily') {
            formattedData = data.map(item => ({
                "ID Karyawan": item.employee_id || '-',
                "Nama Lengkap": item.full_name,
                "Tanggal": item.date_clean, // Format YYYY-MM-DD
                "Jam Masuk": item.time_in || '-',
                "Jam Pulang": item.time_out || '-',
                "Status": item.status,
                "Keterangan": item.notes || ''
            }));
            fileName = `Rekap_Harian_${startDate}_sd_${endDate}.xlsx`;
            sheetName = "Absensi Harian";
        } else {
            formattedData = data.map(item => ({
                "Nama Event": item.event_name,
                "Tanggal Event": item.event_date,
                "Lokasi": item.location,
                "Nama Peserta": item.full_name,
                "ID Karyawan": item.employee_id || '-',
                "Waktu Hadir": item.join_time + " WITA"
            }));
            const eventTitle = eventsList.find(e => e.id == selectedEventId)?.title || "Event";
            fileName = `Rekap_Event_${eventTitle.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`;
            sheetName = "Kehadiran Event";
        }

        // 2. Buat Worksheet
        const worksheet = XLSX.utils.json_to_sheet(formattedData);

        // 3. Auto Width Kolom (Biar Rapi)
        const columnWidths = Object.keys(formattedData[0] || {}).map(key => ({
            wch: Math.max(key.length, 20) // Minimal lebar 20 karakter
        }));
        worksheet['!cols'] = columnWidths;

        // 4. Buat Workbook & Download
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
        XLSX.writeFile(workbook, fileName);
    };

    return (
        <div className="flex bg-gray-50 min-h-screen font-sans text-gray-800">
            <Sidebar />
            <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0">
                
                {/* HEADER */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Laporan & Rekap</h1>
                        <p className="text-gray-500 mt-1">Export data kehadiran dan kegiatan karyawan.</p>
                    </div>
                    
                    {/* Tombol Export Excel */}
                    <button onClick={exportToExcel} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-green-200 transition flex items-center gap-2 transform active:scale-95">
                        <FontAwesomeIcon icon={faFileExcel} /> Download Excel
                    </button>
                </div>

                {/* TAB SWITCHER */}
                <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-gray-200 inline-flex mb-6 w-full md:w-auto">
                    <button onClick={() => setActiveTab('daily')} className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 ${activeTab === 'daily' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <FontAwesomeIcon icon={faClock} /> Absensi Harian
                    </button>
                    <button onClick={() => setActiveTab('event')} className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 ${activeTab === 'event' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <FontAwesomeIcon icon={faBullhorn} /> Absensi Event
                    </button>
                </div>

                {/* FILTER SECTION */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8 flex flex-col md:flex-row items-end gap-4">
                    
                    {activeTab === 'daily' ? (
                        <>
                            <div className="w-full md:w-auto flex-1">
                                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block ml-1">Dari Tanggal</label>
                                <div className="relative">
                                    <input type="date" className="w-full p-3 pl-10 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white outline-none focus:ring-2 ring-indigo-500 transition cursor-pointer font-medium"
                                        value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                                    <FontAwesomeIcon icon={faCalendarAlt} className="absolute left-4 top-4 text-gray-400 pointer-events-none"/>
                                </div>
                            </div>
                            <div className="w-full md:w-auto flex-1">
                                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block ml-1">Sampai Tanggal</label>
                                <div className="relative">
                                    <input type="date" className="w-full p-3 pl-10 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white outline-none focus:ring-2 ring-indigo-500 transition cursor-pointer font-medium"
                                        value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                                    <FontAwesomeIcon icon={faCalendarAlt} className="absolute left-4 top-4 text-gray-400 pointer-events-none"/>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="w-full md:w-auto flex-1">
                            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block ml-1">Pilih Kegiatan / Event</label>
                            <div className="relative">
                                <select 
                                    className="w-full p-3 pl-10 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white outline-none focus:ring-2 ring-indigo-500 transition cursor-pointer font-medium appearance-none"
                                    value={selectedEventId}
                                    onChange={(e) => setSelectedEventId(e.target.value)}
                                >
                                    <option value="">-- Pilih Event --</option>
                                    {eventsList.map(event => (
                                        <option key={event.id} value={event.id}>
                                            {event.title} ({event.formatted_date})
                                        </option>
                                    ))}
                                </select>
                                <FontAwesomeIcon icon={faList} className="absolute left-4 top-4 text-gray-400 pointer-events-none"/>
                            </div>
                        </div>
                    )}

                    <button onClick={fetchData} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition w-full md:w-auto flex justify-center items-center gap-2 shadow-lg shadow-indigo-200">
                        <FontAwesomeIcon icon={faSearch} /> Tampilkan
                    </button>
                </div>

                {/* TABEL DATA */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-100 font-bold tracking-wider">
                                {activeTab === 'daily' ? (
                                    <tr>
                                        <th className="p-5">Pegawai</th>
                                        <th className="p-5">Tanggal</th>
                                        <th className="p-5">Jam Masuk</th>
                                        <th className="p-5">Jam Pulang</th>
                                        <th className="p-5 text-center">Status</th>
                                    </tr>
                                ) : (
                                    <tr>
                                        <th className="p-5">Nama Event</th>
                                        <th className="p-5">Tanggal & Lokasi</th>
                                        <th className="p-5">Peserta</th>
                                        <th className="p-5 text-right">Waktu Hadir</th>
                                    </tr>
                                )}
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan="5" className="p-12 text-center text-gray-400">Memuat data...</td></tr>
                                ) : data.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="p-16 text-center">
                                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                                                <FontAwesomeIcon icon={faInfoCircle} size="lg"/>
                                            </div>
                                            <p className="text-gray-500 font-medium">Belum ada data untuk ditampilkan.</p>
                                            {activeTab === 'daily' ? (
                                                <p className="text-gray-400 text-sm mt-1">Data otomatis dimuat per bulan ini.</p>
                                            ) : (
                                                <p className="text-gray-400 text-sm mt-1">Silakan pilih event di atas dan klik Tampilkan.</p>
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    data.map((item, index) => (
                                        activeTab === 'daily' ? (
                                            <tr key={index} className="hover:bg-blue-50/50 transition">
                                                <td className="p-5">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold border-2 border-white shadow-sm">
                                                            {item.full_name?.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 text-sm">{item.full_name}</p>
                                                            <p className="text-[11px] font-bold text-gray-400 uppercase">{item.employee_id || 'ID: -'}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-5 text-sm font-medium text-gray-600">
                                                    {new Date(item.date_clean).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </td>
                                                <td className="p-5"><span className="font-mono text-sm font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{item.time_in || '-'}</span></td>
                                                <td className="p-5"><span className="font-mono text-sm font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded">{item.time_out || '-'}</span></td>
                                                <td className="p-5 text-center">
                                                    <span className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase border ${item.status === 'On Time' || item.status === 'Present' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200'}`}>
                                                        {item.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ) : (
                                            <tr key={index} className="hover:bg-indigo-50/50 transition">
                                                <td className="p-5">
                                                    <p className="font-bold text-gray-900 text-sm">{item.event_name}</p>
                                                </td>
                                                <td className="p-5">
                                                    <p className="text-sm font-bold text-gray-600">{item.event_date}</p>
                                                    <p className="text-xs text-gray-400">{item.location}</p>
                                                </td>
                                                <td className="p-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                                                            {item.full_name?.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 text-sm">{item.full_name}</p>
                                                            <p className="text-[10px] text-gray-400">{item.employee_id}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-5 text-right">
                                                    <span className="font-mono text-sm font-bold text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100">
                                                        {item.join_time} WITA
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {data.length > 0 && (
                        <div className="bg-gray-50 border-t border-gray-200 p-4 text-center text-xs text-gray-500 font-bold uppercase tracking-widest">
                            Menampilkan {data.length} Data
                        </div>
                    )}
                </div>

            </main>
        </div>
    );
};

export default RecapAttendance;