import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import api from "./api/axiosInstance";
import Swal from 'sweetalert2';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faWallet, faPlus, faHistory, faFileInvoiceDollar, 
  faMoneyBillWave, faReceipt, faTimes, faCheck, 
  faHourglassHalf, faPaperclip, faInfoCircle, faFileUpload,
  faGasPump, faUtensils, faStethoscope, faBoxOpen, faEdit, faSpinner,
  faCalendarAlt
} from '@fortawesome/free-solid-svg-icons';

// --- IMPORT DATEPICKER ---
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import id from 'date-fns/locale/id'; // Bahasa Indonesia
registerLocale('id', id);

function Reimbursement() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ pending_total: 0, paid_total: 0 });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  // State Edit
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // State Form
  const [formData, setFormData] = useState({
    item: "",
    amount: "", // Disimpan sebagai string terformat "50.000"
    category: "Transport",
    date: null, // Menggunakan Date Object untuk DatePicker
    description: ""
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resItems, resStats] = await Promise.all([
        api.get("/reimbursements"),
        api.get("/reimbursements/stats")
      ]);
      setItems(resItems.data);
      setStats(resStats.data);
    } catch (error) { 
      console.error("Gagal ambil data", error); 
    }
  };

  const resetForm = () => {
    setFormData({ item: "", amount: "", category: "Transport", date: null, description: "" });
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
    
    // Format amount jadi rupiah saat edit ("50000" -> "50.000")
    const formattedAmount = new Intl.NumberFormat('id-ID').format(item.amount);

    setFormData({
        item: item.item,
        amount: formattedAmount,
        category: item.category,
        date: new Date(item.date), // Convert string ke Date Object
        description: item.description
    });
    setFile(null); // File opsional saat edit
    setShowModal(true);
  };

  // LOGIKA FORMAT RUPIAH SAAT MENGETIK
  const handleAmountChange = (e) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, '');
    if (rawValue) {
        const formatted = new Intl.NumberFormat('id-ID').format(rawValue);
        setFormData({ ...formData, amount: formatted });
    } else {
        setFormData({ ...formData, amount: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validasi Wajib
    if (!formData.date) {
        Swal.fire('Peringatan', 'Mohon pilih tanggal pengeluaran.', 'warning');
        return;
    }

    // Validasi File: Wajib jika Tambah Baru, Opsional jika Edit
    if (!isEditing && !file) {
      Swal.fire('Peringatan', 'Wajib upload bukti struk/nota!', 'warning');
      return;
    }

    setLoading(true);

    // Hapus titik sebelum kirim ke backend ("50.000" -> "50000")
    const rawAmount = formData.amount.replace(/\./g, ''); 

    // Format Tanggal ke YYYY-MM-DD
    const offset = formData.date.getTimezoneOffset();
    const dateLocal = new Date(formData.date.getTime() - (offset*60*1000));
    const formattedDate = dateLocal.toISOString().split('T')[0];

    const data = new FormData();
    data.append("item", formData.item);
    data.append("amount", rawAmount);
    data.append("category", formData.category);
    data.append("date", formattedDate);
    data.append("description", formData.description);
    if (file) data.append("attachment", file);

    try {
      Swal.fire({
          title: 'Memproses...',
          didOpen: () => Swal.showLoading()
      });

      if (isEditing) {
          // MODE EDIT (PUT)
          await api.put(`/reimbursements/${editId}`, data, { 
            headers: { "Content-Type": "multipart/form-data" } 
          });
          Swal.fire('Berhasil!', 'Data klaim berhasil diperbarui.', 'success');
      } else {
          // MODE TAMBAH (POST)
          await api.post("/reimbursements", data, { 
            headers: { "Content-Type": "multipart/form-data" } 
          });
          Swal.fire('Terkirim!', 'Klaim Berhasil Diajukan!', 'success');
      }

      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) { 
      Swal.fire('Gagal', error.response?.data?.message || "Terjadi kesalahan", 'error');
    } finally { 
      setLoading(false); 
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(number);
  };

  const getCategoryIcon = (cat) => {
    switch(cat) {
        case 'Transport': return faGasPump;
        case 'Konsumsi': return faUtensils;
        case 'Medis': return faStethoscope;
        default: return faBoxOpen;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      Approved: "bg-green-100 text-green-700 border-green-200",
      Rejected: "bg-red-100 text-red-700 border-red-200",
      Pending: "bg-amber-100 text-amber-700 border-amber-200"
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${styles[status] || styles.Pending}`}>
        <FontAwesomeIcon icon={status === 'Approved' ? faCheck : status === 'Rejected' ? faTimes : faHourglassHalf} />
        {status === 'Pending' ? 'Menunggu' : status === 'Approved' ? 'Dibayar' : 'Ditolak'}
      </span>
    );
  };

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800 selection:bg-green-100 relative overflow-hidden">
      <Sidebar />

      {/* CSS CUSTOM UNTUK DATEPICKER (TEMA HIJAU EMERALD) */}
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
            border-color: #10B981; /* Emerald-500 */
            box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
            background-color: white;
        }
        .react-datepicker__header {
            background-color: #ECFDF5;
            border-bottom: 1px solid #D1FAE5;
        }
        .react-datepicker__day--selected {
            background-color: #059669 !important; /* Emerald-600 */
            border-radius: 50%;
        }
        .react-datepicker__day:hover {
            border-radius: 50%;
            background-color: #D1FAE5;
        }
      `}</style>

      <main className="flex-1 md:ml-64 p-4 md:p-8 mt-16 md:mt-0 transition-all duration-300 relative z-10">
        
        {/* HEADER */}
        <div className="mb-10 relative z-20">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-green-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30 mr-4 transform -rotate-3">
                            <FontAwesomeIcon icon={faWallet} className="text-xl"/>
                        </div>
                        Klaim & Reimburse
                    </h1>
                    <p className="text-gray-500 mt-2 ml-16">Ajukan klaim pengeluaran dinas dengan mudah.</p>
                </div>
                
                <button 
                    onClick={handleOpenAdd} 
                    className="group bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg transform hover:-translate-y-1 transition-all flex items-center"
                >
                    <FontAwesomeIcon icon={faPlus} className="mr-2" />
                    Buat Klaim Baru
                </button>
            </div>

            {/* KARTU STATISTIK */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/90 backdrop-blur-sm p-6 rounded-3xl border border-white/50 shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-all">
                    <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <FontAwesomeIcon icon={faHourglassHalf} className="text-6xl text-amber-500"/>
                    </div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Sedang Diajukan</p>
                    <h2 className="text-4xl font-extrabold text-amber-500">{formatRupiah(stats.pending_total)}</h2>
                    <p className="text-xs text-gray-400 mt-2">Menunggu persetujuan admin</p>
                </div>

                <div className="bg-white/90 backdrop-blur-sm p-6 rounded-3xl border border-white/50 shadow-sm relative overflow-hidden hover:-translate-y-1 transition-all">
                    <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <FontAwesomeIcon icon={faMoneyBillWave} className="text-6xl text-emerald-500"/>
                    </div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Sudah Dibayarkan</p>
                    <h2 className="text-4xl font-extrabold text-emerald-600">{formatRupiah(stats.paid_total)}</h2>
                    <p className="text-xs text-gray-400 mt-2">Masuk ke rekening Anda</p>
                </div>
            </div>
        </div>

        {/* LIST RIWAYAT */}
        <div className="relative z-20">
            <h3 className="font-bold text-lg text-gray-800 mb-6 flex items-center">
                <FontAwesomeIcon icon={faHistory} className="mr-2 text-gray-400" /> Riwayat Klaim
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {items.length === 0 ? (
                     <div className="col-span-full flex flex-col items-center justify-center p-16 bg-white/60 backdrop-blur-md rounded-3xl border border-dashed border-gray-300 text-gray-400">
                        <p>Belum ada pengajuan klaim.</p>
                    </div>
                ) : (
                    items.map((item, index) => (
                        <div key={index} className="bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-white/50 shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 relative">
                            
                            {/* Tombol Edit (Hanya jika Pending) */}
                            {item.status === 'Pending' && (
                                <button 
                                    onClick={() => handleOpenEdit(item)}
                                    className="absolute top-4 right-4 text-gray-300 hover:text-emerald-600 transition"
                                    title="Edit Klaim"
                                >
                                    <FontAwesomeIcon icon={faEdit} />
                                </button>
                            )}

                            <div className="flex justify-between items-start mb-4 pr-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl shadow-inner">
                                        <FontAwesomeIcon icon={getCategoryIcon(item.category)} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-800 text-lg">{item.item}</h4>
                                        <p className="text-xs text-gray-500 font-medium">{new Date(item.date).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-extrabold text-gray-800 text-lg">{formatRupiah(item.amount)}</div>
                                    <div className="flex justify-end mt-1">{getStatusBadge(item.status)}</div>
                                </div>
                            </div>
                            
                            <div className="bg-gray-50 p-3 rounded-xl text-sm text-gray-600 border border-gray-100 mb-3">
                                <span className="font-bold text-xs uppercase text-gray-400 block mb-1">Keterangan:</span>
                                {item.description}
                            </div>
                            
                            {item.attachment_url && (
                                <a href={`http://localhost:3000${item.attachment_url}`} target="_blank" rel="noreferrer" 
                                   className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-2">
                                    <FontAwesomeIcon icon={faPaperclip}/> Lihat Bukti Struk
                                </a>
                            )}
                        </div>
                    ))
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
                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <FontAwesomeIcon icon={faFileInvoiceDollar} className="text-emerald-500"/>
                        {isEditing ? "Edit Klaim" : "Form Klaim Baru"}
                    </h3>
                    <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-red-500 transition"><FontAwesomeIcon icon={faTimes}/></button>
                </div>
                
                <div className="p-8 max-h-[80vh] overflow-y-auto custom-scrollbar">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        
                        {/* Nama Item */}
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Keperluan</label>
                            <input type="text" required placeholder="Contoh: Bensin Dinas ke Client" 
                                value={formData.item} 
                                onChange={(e) => setFormData({...formData, item: e.target.value})}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium" 
                            />
                        </div>

                        {/* Nominal & Tanggal */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nominal (Rp)</label>
                                <input type="text" required placeholder="0" 
                                    value={formData.amount} 
                                    onChange={handleAmountChange} 
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-gray-700" 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tanggal</label>
                                <div className="relative">
                                    <DatePicker 
                                        selected={formData.date} 
                                        onChange={(date) => setFormData({...formData, date: date})} 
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

                        {/* Kategori */}
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kategori</label>
                            <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} 
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium">
                                <option>Transport</option>
                                <option>Konsumsi</option>
                                <option>Medis</option>
                                <option>Operasional</option>
                                <option>Lainnya</option>
                            </select>
                        </div>

                        {/* Deskripsi */}
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Keterangan Detail</label>
                            <textarea rows="2" required placeholder="Jelaskan detail pengeluaran..." 
                                value={formData.description} 
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium resize-none"
                            ></textarea>
                        </div>

                        {/* Upload Struk */}
                        <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100/50">
                            <label className="block text-xs font-bold text-emerald-700 uppercase mb-2 flex items-center">
                                <FontAwesomeIcon icon={faInfoCircle} className="mr-1.5"/> 
                                {isEditing ? "Upload Struk (Opsional)" : "Upload Struk / Nota (Wajib)"}
                            </label>
                            <div className="relative border-2 border-dashed border-emerald-200 rounded-xl p-4 text-center hover:bg-emerald-50 transition cursor-pointer group bg-white">
                                <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                                <div className="text-emerald-500">
                                    <FontAwesomeIcon icon={faFileUpload} className="text-2xl mb-1"/>
                                    <p className="text-xs font-bold text-gray-600">
                                        {file ? file.name : (isEditing ? "Klik untuk ganti struk" : "Klik upload foto struk")}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold py-4 rounded-xl shadow-lg transform active:scale-[0.98] transition-all">
                            {loading ? <><FontAwesomeIcon icon={faSpinner} spin/> Memproses...</> : (isEditing ? "Simpan Perubahan" : "Ajukan Klaim")}
                        </button>
                    </form>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}

export default Reimbursement;