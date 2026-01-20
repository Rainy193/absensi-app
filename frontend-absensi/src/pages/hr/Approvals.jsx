import React, { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar"; 
import api from "../../api/axiosInstance";
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
    faCheck, 
    faTimes, 
    faCalendarAlt, 
    faClock, 
    faMoneyBillWave, 
    faPaperclip,
    faInbox,
    faUserTie,
    faBuilding
} from "@fortawesome/free-solid-svg-icons";

const Approvals = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Cuti'); 

  const BASE_URL = "http://localhost:3000"; 

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await api.get("/hr/approvals");
      setRequests(res.data);
    } catch (error) {
      console.error("Gagal load approvals", error);
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIC APPROVE/REJECT DENGAN KOMENTAR ---
  const handleAction = (id, category, action) => {
      const isApprove = action === 'Approved';
      const actionText = isApprove ? 'Setujui' : 'Tolak';
      const color = isApprove ? '#10B981' : '#EF4444';

      Swal.fire({
          title: `${actionText} Pengajuan?`,
          text: isApprove 
            ? "Anda Dapat Memberikan Notes/Catatan Untuk Karyawan" 
            : "Anda Dapat Memberikan Notes/Catatan Untuk Karyawan",
          icon: isApprove ? 'question' : 'warning',
          input: 'textarea', // Menampilkan input text area
          inputPlaceholder: isApprove ? 'Tulis catatan (Opsional)...' : 'Tulis alasan penolakan di sini...',
          inputAttributes: {
            'aria-label': 'Tulis pesan di sini'
          },
          showCancelButton: true,
          confirmButtonColor: color,
          cancelButtonColor: '#6B7280',
          confirmButtonText: `Ya, ${actionText}`,
          cancelButtonText: 'Batal',
          showLoaderOnConfirm: true,
          // Validasi: Jika Reject, input tidak boleh kosong
          preConfirm: (inputValue) => {
            if (!isApprove && !inputValue.trim()) {
              Swal.showValidationMessage('Alasan penolakan wajib diisi!');
              return false;
            }
            return inputValue; // Mengembalikan isi komentar
          }
      }).then(async (result) => {
          if (result.isConfirmed) {
              const comment = result.value; // Ambil teks komentar

              try {
                  // Kirim ke Backend (ID, Category, Action, Comment)
                  await api.post("/hr/approvals/action", { 
                      id, 
                      category, 
                      action, 
                      comment: comment 
                  });
                  
                  Swal.fire({
                      icon: 'success',
                      title: 'Berhasil',
                      text: `Pengajuan telah di-${actionText.toLowerCase()}.`,
                      timer: 1500,
                      showConfirmButton: false
                  });

                  fetchRequests(); // Refresh data tabel
              } catch (error) {
                  Swal.fire('Gagal', 'Terjadi kesalahan server.', 'error');
              }
          }
      });
  };

  // --- FILTER DATA ---
  const filteredRequests = requests.filter(req => req.category === activeTab);

  const countCuti = requests.filter(r => r.category === 'Cuti').length;
  const countLembur = requests.filter(r => r.category === 'Lembur').length;
  const countReimburse = requests.filter(r => r.category === 'Reimbursement').length;

  return (
    <div className="flex bg-gray-50 min-h-screen font-sans text-gray-800">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0">
        
        {/* HEADER */}
        <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Persetujuan (Approval)</h1>
            <p className="text-gray-500">Tinjau dan kelola pengajuan karyawan.</p>
        </div>

        {/* --- TAB MENU --- */}
        <div className="flex flex-wrap gap-4 mb-8 border-b border-gray-200 pb-1">
            <button 
                onClick={() => setActiveTab('Cuti')}
                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-t-xl transition-all border-b-2 
                ${activeTab === 'Cuti' ? 'border-purple-600 text-purple-700 bg-purple-50' : 'border-transparent text-gray-400 hover:text-purple-500'}`}
            >
                <FontAwesomeIcon icon={faCalendarAlt} /> Cuti & Izin
                {countCuti > 0 && <span className="ml-1 px-2 py-0.5 bg-purple-200 text-purple-800 text-[10px] rounded-full">{countCuti}</span>}
            </button>

            <button 
                onClick={() => setActiveTab('Lembur')}
                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-t-xl transition-all border-b-2 
                ${activeTab === 'Lembur' ? 'border-orange-500 text-orange-700 bg-orange-50' : 'border-transparent text-gray-400 hover:text-orange-500'}`}
            >
                <FontAwesomeIcon icon={faClock} /> Lembur
                {countLembur > 0 && <span className="ml-1 px-2 py-0.5 bg-orange-200 text-orange-800 text-[10px] rounded-full">{countLembur}</span>}
            </button>

            <button 
                onClick={() => setActiveTab('Reimbursement')}
                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-t-xl transition-all border-b-2 
                ${activeTab === 'Reimbursement' ? 'border-green-600 text-green-700 bg-green-50' : 'border-transparent text-gray-400 hover:text-green-500'}`}
            >
                <FontAwesomeIcon icon={faMoneyBillWave} /> Reimbursement
                {countReimburse > 0 && <span className="ml-1 px-2 py-0.5 bg-green-200 text-green-800 text-[10px] rounded-full">{countReimburse}</span>}
            </button>
        </div>

        {/* --- LIST DATA --- */}
        <div className="space-y-4">
            {loading ? (
                <div className="text-center py-20">
                    <FontAwesomeIcon icon={faInbox} className="text-4xl text-gray-200 mb-4 animate-bounce"/>
                    <p className="text-gray-400">Memuat data...</p>
                </div>
            ) : filteredRequests.length === 0 ? (
                <div className="bg-white p-16 rounded-2xl border border-dashed border-gray-300 text-center">
                    <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                        <FontAwesomeIcon icon={faCheck} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800">Tidak ada pengajuan</h3>
                    <p className="text-gray-400 text-sm">Semua permintaan {activeTab} sudah diproses.</p>
                </div>
            ) : (
                filteredRequests.map((req, index) => (
                    <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 hover:shadow-md transition duration-200">
                        
                        {/* Area Informasi Utama */}
                        <div className="flex items-start gap-5 w-full">
                            {/* Icon Box Dinamis */}
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 shadow-sm mt-1
                                ${req.category === 'Cuti' ? 'bg-purple-50 text-purple-600' : 
                                  req.category === 'Lembur' ? 'bg-orange-50 text-orange-600' : 
                                  'bg-green-50 text-green-600'}`}>
                                <FontAwesomeIcon icon={
                                    req.category === 'Cuti' ? faCalendarAlt : 
                                    req.category === 'Lembur' ? faClock : faMoneyBillWave 
                                } />
                            </div>
                            
                            <div className="flex-1">
                                {/* Baris Atas: Tanggal Pengajuan */}
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-[10px] font-bold uppercase bg-gray-100 text-gray-500 px-2 py-0.5 rounded tracking-wide">
                                        {req.category}
                                    </span>
                                    <span className="text-xs text-gray-400 font-medium">&bull; Diajukan: {req.date_info}</span>
                                </div>
                                
                                {/* Info Karyawan (NAMA, NIK, JABATAN) */}
                                <div className="mb-3">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-gray-900 text-lg leading-tight">{req.full_name}</h3>
                                        <span className="text-[10px] font-mono bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-100" title="NIK Karyawan">
                                            {req.nik || 'No NIK'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 font-medium mt-1 flex items-center gap-3">
                                        <span className="flex items-center gap-1">
                                            <FontAwesomeIcon icon={faUserTie} className="text-gray-400"/> {req.role || '-'}
                                        </span>
                                        <span className="text-gray-300">|</span>
                                        <span className="flex items-center gap-1">
                                            <FontAwesomeIcon icon={faBuilding} className="text-gray-400"/> {req.department || '-'}
                                        </span>
                                    </p>
                                </div>
                                
                                {/* Kotak Detail Pengajuan */}
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 relative">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className={`font-bold text-sm ${req.category === 'Reimbursement' ? 'text-green-600 text-base' : 'text-gray-800'}`}>
                                                {req.title}
                                            </p>
                                            
                                            {/* Durasi Cuti */}
                                            {req.category === 'Cuti' && req.duration && (
                                                <span className="text-xs font-semibold text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded mt-1 inline-block">
                                                    Durasi: {req.duration} Hari
                                                </span>
                                            )}
                                        </div>

                                        {/* SISA CUTI */}
                                        {req.category === 'Cuti' && (
                                            <div className={`text-right px-3 py-1 rounded-lg border ${req.leave_balance < 0 ? 'bg-red-50 border-red-200 text-red-600' : 'bg-blue-50 border-blue-200 text-blue-600'}`}>
                                                <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5">Sisa Cuti</p>
                                                <p className="text-sm font-extrabold">{req.leave_balance} Hari</p>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <p className="text-sm text-gray-600 mt-2 italic border-t border-gray-200 pt-2">
                                        "{req.reason || 'Tidak ada keterangan tambahan'}"
                                    </p>

                                    {/* Link Lampiran */}
                                    {req.attachment_url && (
                                        <div className="mt-3 border-t border-gray-200 pt-2">
                                            <a 
                                                href={`${BASE_URL}${req.attachment_url}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline transition"
                                            >
                                                <FontAwesomeIcon icon={faPaperclip} /> 
                                                Lihat Bukti Lampiran
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Tombol Aksi (Kanan) */}
                        <div className="flex gap-3 w-full lg:w-auto mt-2 lg:mt-0 lg:flex-col xl:flex-row">
                            <button 
                                onClick={() => handleAction(req.id, req.category, 'Rejected')}
                                className="flex-1 lg:flex-none px-5 py-2.5 rounded-xl border border-red-200 text-red-600 font-bold hover:bg-red-50 transition flex items-center justify-center gap-2 text-sm shadow-sm"
                            >
                                <FontAwesomeIcon icon={faTimes} /> Tolak
                            </button>
                            <button 
                                onClick={() => handleAction(req.id, req.category, 'Approved')}
                                className="flex-1 lg:flex-none px-5 py-2.5 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 shadow-lg shadow-green-200 transition flex items-center justify-center gap-2 text-sm"
                            >
                                <FontAwesomeIcon icon={faCheck} /> Setujui
                            </button>
                        </div>
                    </div>
                ))
            )}
        </div>

      </main>
    </div>
  );
};

export default Approvals;