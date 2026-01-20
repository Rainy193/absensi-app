import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import api from "./api/axiosInstance";
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, faHistory, faClock, faTimes, faPaperclip, 
  faFileAlt, faEdit, faSpinner, faHourglassHalf, 
  faCheckCircle, faStopwatch, faCalendarAlt
} from '@fortawesome/free-solid-svg-icons';

// --- IMPORT DATEPICKER ---
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import id from 'date-fns/locale/id'; // Bahasa Indonesia
registerLocale('id', id);

const Overtime = () => {
  const [loading, setLoading] = useState(true);
  const [overtimeList, setOvertimeList] = useState([]);
  const [stats, setStats] = useState({ totalRequests: 0, pending: 0, totalHours: 0 });
  
  // State Modal & Form
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [formData, setFormData] = useState({
    date: new Date(), // Gunakan Object Date untuk DatePicker
    start_time: '', 
    end_time: '', 
    reason: ''
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchOvertime();
  }, []);

  const fetchOvertime = async () => {
    try {
      const res = await api.get("/overtime");
      const data = res.data;
      setOvertimeList(data);

      const pendingCount = data.filter(item => item.status === 'Pending').length;
      const totalMinutes = data.reduce((acc, curr) => acc + (parseInt(curr.duration) || 0), 0);
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;

      setStats({
        totalRequests: data.length,
        pending: pendingCount,
        totalHours: `${hours}j ${mins}m`
      });

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ date: new Date(), start_time: '', end_time: '', reason: '' });
    setFile(null);
    setIsEditing(false);
    setEditId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setIsEditing(true);
    setEditId(item.id);
    setFormData({
        date: new Date(item.date), // Convert string DB ke Date Object
        start_time: item.start_time.substring(0, 5),
        end_time: item.end_time.substring(0, 5),
        reason: item.reason
    });
    setFile(null); 
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.end_time <= formData.start_time) {
        Swal.fire('Error', 'Jam Selesai harus lebih besar dari Jam Mulai', 'error');
        return;
    }

    // Format tanggal ke YYYY-MM-DD untuk dikirim ke Backend
    // Kita perlu menyesuaikan zona waktu agar tidak mundur satu hari
    const offset = formData.date.getTimezoneOffset();
    const dateLocal = new Date(formData.date.getTime() - (offset*60*1000));
    const formattedDate = dateLocal.toISOString().split('T')[0];

    const data = new FormData();
    data.append("date", formattedDate);
    data.append("start_time", formData.start_time);
    data.append("end_time", formData.end_time);
    data.append("reason", formData.reason);
    if (file) data.append("attachment", file);

    try {
        Swal.fire({ title: 'Memproses...', didOpen: () => Swal.showLoading() });

        if (isEditing) {
            await api.put(`/overtime/${editId}`, data, { headers: { "Content-Type": "multipart/form-data" }});
            Swal.fire('Berhasil!', 'Data lembur diperbarui.', 'success');
        } else {
            await api.post("/overtime", data, { headers: { "Content-Type": "multipart/form-data" }});
            Swal.fire('Terkirim!', 'Pengajuan lembur berhasil dikirim.', 'success');
        }
        setShowModal(false);
        resetForm();
        fetchOvertime(); 
    } catch (error) {
        Swal.fire('Gagal', error.response?.data?.message || "Terjadi kesalahan", 'error');
    }
  };

  // Helper Format
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatDuration = (minutes) => {
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return `${h} Jam ${m > 0 ? m + 'm' : ''}`;
  };

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800">
      <Sidebar />
      
      {/* CSS CUSTOM UNTUK DATEPICKER AGAR CANTIK */}
      <style>{`
        .react-datepicker-wrapper { width: 100%; }
        .react-datepicker__input-container input {
            width: 100%;
            padding: 0.75rem 1rem 0.75rem 2.5rem; /* Padding kiri buat icon */
            border-radius: 0.75rem;
            border: 1px solid #E5E7EB;
            outline: none;
            background-color: #F9FAFB;
            font-weight: 500;
            color: #374151;
            transition: all 0.2s;
        }
        .react-datepicker__input-container input:focus {
            border-color: #3B82F6;
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
            background-color: white;
        }
        .react-datepicker__header {
            background-color: #EFF6FF;
            border-bottom: 1px solid #DBEAFE;
        }
        .react-datepicker__day--selected {
            background-color: #2563EB !important;
            border-radius: 50%;
        }
        .react-datepicker__day:hover {
            border-radius: 50%;
            background-color: #DBEAFE;
        }
      `}</style>

      <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0 w-full overflow-hidden">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
                <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
                    <span className="bg-blue-600 text-white w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-blue-200">
                        <FontAwesomeIcon icon={faClock} />
                    </span>
                    Lembur (Overtime)
                </h1>
                <p className="text-gray-500 mt-1 ml-14">Ajukan dan pantau riwayat lembur Anda.</p>
            </div>
            
            <button onClick={handleOpenAdd} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 transition transform hover:-translate-y-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faPlus} /> Buat Pengajuan
            </button>
        </div>

        {/* --- STATS CARDS --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Pengajuan</p>
                    <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{stats.totalRequests}</h3>
                </div>
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                    <FontAwesomeIcon icon={faHistory} size="lg"/>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Menunggu Approval</p>
                    <h3 className="text-2xl font-extrabold text-yellow-600 mt-1">{stats.pending}</h3>
                </div>
                <div className="p-3 bg-yellow-50 text-yellow-600 rounded-xl">
                    <FontAwesomeIcon icon={faHourglassHalf} size="lg"/>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Jam Lembur</p>
                    <h3 className="text-2xl font-extrabold text-green-600 mt-1">{stats.totalHours}</h3>
                </div>
                <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                    <FontAwesomeIcon icon={faStopwatch} size="lg"/>
                </div>
            </div>
        </div>

        {/* --- TABEL DATA --- */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="font-bold text-gray-800">Riwayat Pengajuan</h3>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
                        <tr>
                            <th className="px-6 py-4">Tanggal</th>
                            <th className="px-6 py-4">Waktu</th>
                            <th className="px-6 py-4">Durasi</th>
                            <th className="px-6 py-4">Keterangan</th>
                            <th className="px-6 py-4 text-center">Bukti</th>
                            <th className="px-6 py-4 text-center">Status</th>
                            <th className="px-6 py-4 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr><td colSpan="7" className="text-center py-8 text-gray-400">Loading data...</td></tr>
                        ) : overtimeList.length === 0 ? (
                            <tr><td colSpan="7" className="text-center py-8 text-gray-400">Belum ada data lembur.</td></tr>
                        ) : (
                            overtimeList.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 transition duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-700">
                                        {formatDate(item.date)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 font-mono text-sm">
                                        {item.start_time.substring(0,5)} - {item.end_time.substring(0,5)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-bold border border-blue-100">
                                            {formatDuration(item.duration)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" title={item.reason}>
                                        {item.reason}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {item.attachment_url ? (
                                            <a href={`http://localhost:3000${item.attachment_url}`} target="_blank" rel="noreferrer" 
                                               className="text-gray-400 hover:text-blue-600 transition" title="Lihat Bukti">
                                                <FontAwesomeIcon icon={faPaperclip} />
                                            </a>
                                        ) : <span className="text-gray-300">-</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border flex items-center justify-center gap-1 w-fit mx-auto
                                            ${item.status === 'Approved' ? 'bg-green-100 text-green-700 border-green-200' : 
                                              item.status === 'Rejected' ? 'bg-red-100 text-red-700 border-red-200' : 
                                              'bg-yellow-100 text-yellow-700 border-yellow-200'}`}>
                                            {item.status === 'Approved' && <FontAwesomeIcon icon={faCheckCircle}/>}
                                            {item.status === 'Pending' && <FontAwesomeIcon icon={faHourglassHalf}/>}
                                            {item.status === 'Rejected' && <FontAwesomeIcon icon={faTimes}/>}
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {item.status === 'Pending' && (
                                            <button 
                                                onClick={() => handleOpenEdit(item)}
                                                className="text-gray-400 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition"
                                                title="Edit Pengajuan"
                                            >
                                                <FontAwesomeIcon icon={faEdit} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>

        {/* --- MODAL FORM --- */}
        {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <h3 className="font-bold text-lg text-gray-800">{isEditing ? "Edit Lembur" : "Form Pengajuan Lembur"}</h3>
                        <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-red-500 transition">
                            <FontAwesomeIcon icon={faTimes} size="lg"/>
                        </button>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        {/* --- DATE PICKER BARU --- */}
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tanggal Lembur</label>
                            <div className="relative">
                                <DatePicker 
                                    selected={formData.date} 
                                    onChange={(date) => setFormData({...formData, date: date})} 
                                    dateFormat="dd MMMM yyyy"
                                    locale="id"
                                    placeholderText="Pilih Tanggal"
                                    className="w-full" // CSS dihandle oleh tag <style> di atas
                                />
                                {/* Icon Kalender Absolut */}
                                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                                    <FontAwesomeIcon icon={faCalendarAlt} />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Jam Mulai</label>
                                <input type="time" required value={formData.start_time} onChange={(e) => setFormData({...formData, start_time: e.target.value})}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 outline-none font-medium text-gray-700" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Jam Selesai</label>
                                <input type="time" required value={formData.end_time} onChange={(e) => setFormData({...formData, end_time: e.target.value})}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 outline-none font-medium text-gray-700" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Keterangan / Alasan</label>
                            <textarea required rows="2" value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})}
                                placeholder="Contoh: Menyelesaikan laporan akhir bulan..."
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 outline-none resize-none text-gray-700"></textarea>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 border-dashed">
                            <label className="block text-xs font-bold text-blue-700 uppercase mb-2">Upload Bukti (Opsional)</label>
                            <input type="file" onChange={(e) => setFile(e.target.files[0])} 
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 cursor-pointer"/>
                        </div>

                        <div className="pt-2">
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg transition active:scale-[0.98]">
                                {isEditing ? "Simpan Perubahan" : "Kirim Pengajuan"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default Overtime;