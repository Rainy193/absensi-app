import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import api from "./api/axiosInstance";
import Swal from 'sweetalert2'; 

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCalendarAlt, faPaperPlane, faHistory, faPlus, faTimes, 
  faCheck, faHourglassHalf, faFileUpload, faUmbrellaBeach, 
  faProcedures, faClipboardList, faInfoCircle, faPaperclip, faEdit, faSpinner 
} from '@fortawesome/free-solid-svg-icons';

// --- IMPORT DATEPICKER ---
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import id from 'date-fns/locale/id'; // Bahasa Indonesia
registerLocale('id', id);

function Leaves() {
  const [leaves, setLeaves] = useState([]);
  const [balance, setBalance] = useState({ quota: 0, used: 0, remaining: 0 });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  // State Edit
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // State Form
  const [formData, setFormData] = useState({
    type: "Cuti Tahunan",
    start_date: null, // Gunakan null untuk DatePicker
    end_date: null,
    reason: ""
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resHistory, resBalance] = await Promise.all([
        api.get("/leaves"),
        api.get("/leaves/balance")
      ]);
      setLeaves(resHistory.data);
      setBalance(resBalance.data);
    } catch (error) { 
      console.error("Gagal ambil data", error); 
    }
  };

  const resetForm = () => {
    setFormData({ type: "Cuti Tahunan", start_date: null, end_date: null, reason: "" });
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
        type: item.type,
        // Convert string dari DB ke Date Object agar terbaca DatePicker
        start_date: new Date(item.start_date),
        end_date: new Date(item.end_date),
        reason: item.reason
    });
    setFile(null); 
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validasi Wajib
    if (!formData.start_date || !formData.end_date) {
        Swal.fire('Peringatan', 'Mohon lengkapi tanggal mulai dan selesai.', 'warning');
        return;
    }

    if (formData.end_date < formData.start_date) {
        Swal.fire('Peringatan', 'Tanggal selesai tidak boleh sebelum tanggal mulai.', 'warning');
        return;
    }

    // Validasi File Sakit
    if (formData.type === 'Sakit' && !file && !isEditing) {
      Swal.fire('Peringatan', 'Wajib melampirkan Surat Dokter jika Sakit!', 'warning');
      return;
    }

    setLoading(true);

    // Helper: Format Date Object ke YYYY-MM-DD (Local Time)
    const formatDateToDB = (date) => {
        if (!date) return '';
        const offset = date.getTimezoneOffset();
        const dateLocal = new Date(date.getTime() - (offset*60*1000));
        return dateLocal.toISOString().split('T')[0];
    };

    const data = new FormData();
    data.append("type", formData.type);
    data.append("start_date", formatDateToDB(formData.start_date));
    data.append("end_date", formatDateToDB(formData.end_date));
    data.append("reason", formData.reason);
    if (file) data.append("attachment", file);

    try {
      Swal.fire({
          title: 'Memproses...',
          didOpen: () => Swal.showLoading()
      });

      if (isEditing) {
          await api.put(`/leaves/${editId}`, data, { 
            headers: { "Content-Type": "multipart/form-data" } 
          });
          Swal.fire('Berhasil!', 'Data cuti berhasil diperbarui.', 'success');
      } else {
          await api.post("/leaves", data, { 
            headers: { "Content-Type": "multipart/form-data" } 
          });
          Swal.fire('Terkirim!', 'Pengajuan Cuti Berhasil Dikirim!', 'success');
      }
      
      setShowModal(false);
      resetForm();
      fetchData(); 
    } catch (error) { 
      const errMsg = error.response?.data?.message || "Terjadi kesalahan sistem";
      Swal.fire('Gagal', errMsg, 'error');
    } finally { 
      setLoading(false); 
    }
  };

  // Helper Warna Status
  const getStatusBadge = (status) => {
    const styles = {
      Approved: "bg-green-100 text-green-700 border-green-200",
      Rejected: "bg-red-100 text-red-700 border-red-200",
      Pending:  "bg-amber-100 text-amber-700 border-amber-200"
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${styles[status] || styles.Pending}`}>
        <FontAwesomeIcon icon={status === 'Approved' ? faCheck : status === 'Rejected' ? faTimes : faHourglassHalf} />
        {status === 'Pending' ? 'Menunggu' : status === 'Approved' ? 'Disetujui' : 'Ditolak'}
      </span>
    );
  };

  // Helper Ikon Tipe Cuti
  const getLeaveIcon = (type) => {
    if (type === 'Sakit') return { icon: faProcedures, color: 'text-red-500', bg: 'bg-red-50' };
    if (type === 'Izin') return { icon: faClipboardList, color: 'text-amber-500', bg: 'bg-amber-50' };
    return { icon: faUmbrellaBeach, color: 'text-teal-600', bg: 'bg-teal-50' }; 
  };

  // Helper Label Upload File
  const getUploadLabel = () => {
      if (formData.type === 'Sakit') return "Upload Surat Dokter (Wajib)";
      if (formData.type === 'Izin') return "Upload Bukti (Opsional)";
      return "Lampiran (Opsional)";
  };

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800 selection:bg-teal-100 relative overflow-hidden">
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
            border-color: #14B8A6; /* Teal color for focus */
            box-shadow: 0 0 0 2px rgba(20, 184, 166, 0.2);
            background-color: white;
        }
        .react-datepicker__header {
            background-color: #F0FDFA;
            border-bottom: 1px solid #CCFBF1;
        }
        .react-datepicker__day--selected {
            background-color: #0D9488 !important;
            border-radius: 50%;
        }
        .react-datepicker__day:hover {
            border-radius: 50%;
            background-color: #CCFBF1;
        }
      `}</style>

      <main className="flex-1 md:ml-64 p-4 md:p-8 mt-16 md:mt-0 transition-all duration-300 relative z-10">
        
        {/* HEADER & BUTTON */}
        <div className="mb-10 relative z-20">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-green-500 flex items-center justify-center text-white shadow-lg shadow-teal-500/30 mr-4 transform -rotate-3">
                            <FontAwesomeIcon icon={faCalendarAlt} className="text-xl"/>
                        </div>
                        Cuti & Izin
                    </h1>
                    <p className="text-gray-500 mt-2 ml-16">Kelola jatah libur dan pengajuan izin.</p>
                </div>
                
                <button 
                    onClick={handleOpenAdd} 
                    className="group bg-gradient-to-r from-teal-500 to-green-500 hover:from-teal-600 hover:to-green-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg transform hover:-translate-y-1 transition-all flex items-center"
                >
                    <FontAwesomeIcon icon={faPlus} className="mr-2" />
                    Ajukan Cuti
                </button>
            </div>

            {/* KARTU INFO KUOTA (STATS) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/90 backdrop-blur-sm p-6 rounded-3xl border border-white/50 shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                    <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <FontAwesomeIcon icon={faUmbrellaBeach} className="text-6xl text-teal-600"/>
                    </div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Sisa Kuota Tahun Ini</p>
                    <h2 className="text-4xl font-extrabold text-teal-600">{balance.remaining} <span className="text-lg text-gray-400 font-medium">Hari</span></h2>
                </div>

                <div className="bg-white/90 backdrop-blur-sm p-6 rounded-3xl border border-white/50 shadow-sm relative overflow-hidden hover:-translate-y-1 transition-all duration-300">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Sudah Dipakai</p>
                    <h2 className="text-4xl font-extrabold text-gray-700">{balance.used} <span className="text-lg text-gray-400 font-medium">Hari</span></h2>
                </div>

                 <div className="bg-white/90 backdrop-blur-sm p-6 rounded-3xl border border-white/50 shadow-sm relative overflow-hidden hover:-translate-y-1 transition-all duration-300">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Jatah Tahunan</p>
                    <h2 className="text-4xl font-extrabold text-gray-400">{balance.quota} <span className="text-lg text-gray-300 font-medium">Hari</span></h2>
                </div>
            </div>
        </div>

        {/* LIST RIWAYAT */}
        <div className="relative z-20">
            <h3 className="font-bold text-lg text-gray-800 mb-6 flex items-center">
                <FontAwesomeIcon icon={faHistory} className="mr-2 text-gray-400" /> Riwayat Pengajuan
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {leaves.length === 0 ? (
                     <div className="col-span-full flex flex-col items-center justify-center p-16 bg-white/60 backdrop-blur-md rounded-3xl border border-dashed border-gray-300 text-gray-400">
                        <p>Belum ada riwayat cuti.</p>
                    </div>
                ) : (
                    leaves.map((item, index) => {
                        const style = getLeaveIcon(item.type);
                        return (
                            <div key={index} className="bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-white/50 shadow-sm hover:shadow-xl hover:shadow-teal-100/40 transition-all duration-300 group hover:-translate-y-1 relative">
                                {/* Tombol Edit (Hanya jika Pending) */}
                                {item.status === 'Pending' && (
                                    <button 
                                        onClick={() => handleOpenEdit(item)}
                                        className="absolute top-4 right-4 text-gray-300 hover:text-teal-600 transition"
                                        title="Edit Pengajuan"
                                    >
                                        <FontAwesomeIcon icon={faEdit} />
                                    </button>
                                )}

                                <div className="flex justify-between items-start mb-4 pr-8">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-2xl ${style.bg} ${style.color} flex items-center justify-center text-xl shadow-inner`}>
                                            <FontAwesomeIcon icon={style.icon} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800 text-lg">{item.type}</h4>
                                            <p className="text-xs text-gray-500 font-medium mt-0.5">Diajukan: {new Date(item.created_at).toLocaleDateString('id-ID')}</p>
                                        </div>
                                    </div>
                                    {getStatusBadge(item.status)}
                                </div>
                                
                                <div className="space-y-3 pl-2 border-l-2 border-gray-100 ml-6">
                                    <div className="text-sm font-semibold text-gray-700 bg-gray-50 inline-block px-3 py-1 rounded-lg">
                                        📅 {new Date(item.start_date).toLocaleDateString('id-ID')} - {new Date(item.end_date).toLocaleDateString('id-ID')}
                                        <span className="ml-2 text-gray-400 font-normal">({item.duration} Hari)</span>
                                    </div>
                                    <p className="text-sm text-gray-500 italic line-clamp-2">"{item.reason}"</p>
                                    
                                    {item.attachment_url && (
                                        <div className="pt-2">
                                            <a href={`http://localhost:3000${item.attachment_url}`} target="_blank" rel="noreferrer" 
                                               className="text-xs font-bold text-teal-600 hover:text-teal-800 hover:underline flex items-center gap-2 bg-teal-50 w-fit px-3 py-1.5 rounded-lg transition-colors">
                                                <FontAwesomeIcon icon={faPaperclip}/> Lihat File Lampiran
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
      </main>

      {/* MODAL FORM */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-fadeIn border border-gray-100">
                <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-xl font-bold text-gray-800">
                        {isEditing ? "Edit Pengajuan" : "Form Pengajuan Cuti"}
                    </h3>
                    <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-red-500 transition"><FontAwesomeIcon icon={faTimes}/></button>
                </div>
                
                <div className="p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Jenis Cuti</label>
                            <div className="relative">
                                <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}
                                    className="w-full p-3 pl-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none font-medium appearance-none">
                                    <option>Cuti Tahunan</option>
                                    <option>Sakit</option>
                                    <option>Izin</option>
                                </select>
                            </div>
                        </div>

                        {/* --- DATE PICKER SECTION --- */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Mulai</label>
                                <div className="relative">
                                    <DatePicker 
                                        selected={formData.start_date} 
                                        onChange={(date) => setFormData({...formData, start_date: date})} 
                                        dateFormat="dd MMM yyyy"
                                        locale="id"
                                        placeholderText="Pilih Tanggal"
                                        className="w-full"
                                    />
                                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                                        <FontAwesomeIcon icon={faCalendarAlt} />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Selesai</label>
                                <div className="relative">
                                    <DatePicker 
                                        selected={formData.end_date} 
                                        onChange={(date) => setFormData({...formData, end_date: date})} 
                                        dateFormat="dd MMM yyyy"
                                        locale="id"
                                        placeholderText="Pilih Tanggal"
                                        className="w-full"
                                    />
                                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                                        <FontAwesomeIcon icon={faCalendarAlt} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Alasan</label>
                            <textarea required rows="2" value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} placeholder="Jelaskan alasan cuti..." className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none font-medium resize-none text-gray-700"></textarea>
                        </div>

                        <div className={`bg-blue-50/50 p-4 rounded-xl border border-blue-100/50 ${formData.type === 'Sakit' ? 'ring-2 ring-red-100 bg-red-50/30' : ''}`}>
                            <label className="block text-xs font-bold text-teal-700 uppercase mb-2 flex items-center">
                                <FontAwesomeIcon icon={faInfoCircle} className="mr-1.5"/> 
                                {getUploadLabel()}
                            </label>
                            
                            <div className="relative border-2 border-dashed border-teal-200 rounded-xl p-6 text-center hover:bg-teal-50/50 hover:border-teal-400 transition cursor-pointer group bg-white">
                                <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                                <div className="flex flex-col items-center justify-center text-teal-500 group-hover:scale-105 transition-transform">
                                    <FontAwesomeIcon icon={faFileUpload} className="text-2xl mb-2"/>
                                    <p className="text-sm font-bold text-gray-600">
                                        {file ? <span className="text-teal-600 break-all">{file.name}</span> : "Klik untuk upload file"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-teal-500 to-green-500 hover:from-teal-600 hover:to-green-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-500/30 transform active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                            {loading ? <><FontAwesomeIcon icon={faSpinner} spin/> Memproses...</> : <><FontAwesomeIcon icon={faPaperPlane} /> {isEditing ? "Simpan Perubahan" : "Kirim Pengajuan"}</>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}

export default Leaves;