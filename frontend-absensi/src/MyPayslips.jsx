import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import api from "./api/axiosInstance";
import Swal from 'sweetalert2'; // Import SweetAlert
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFileInvoiceDollar, faEye, faEyeSlash, 
  faPrint, faTimes, faBuilding, faCheckCircle, 
  faSearch, faFilter, faUserTie, faUsers,
  faEdit, faTrash, faSave, faSpinner // Icon Baru
} from '@fortawesome/free-solid-svg-icons';

function MyPayslips() {
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showValues, setShowValues] = useState(false);
  
  // State Modal Detail & Edit
  const [selectedSlip, setSelectedSlip] = useState(null); // Untuk Preview/Cetak
  const [editSlip, setEditSlip] = useState(null); // Untuk Edit Data
  const [isSaving, setIsSaving] = useState(false);

  // State Filter & Tab
  const [activeTab, setActiveTab] = useState("personal"); 
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [departments, setDepartments] = useState([]);

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const isAdmin = user.role === 'HR' || user.role === 'Super Admin' || user.role === 'Admin';

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let endpoint = "/payroll/my-history"; 
      if (activeTab === 'all' && isAdmin) endpoint = "/payroll/all";

      const res = await api.get(endpoint);
      setPayslips(res.data);

      if (activeTab === 'all') {
          const depts = [...new Set(res.data.map(item => item.department).filter(Boolean))];
          setDepartments(depts);
      }
    } catch (error) {
      console.error("Gagal ambil data", error);
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIC HAPUS ---
  const handleDelete = (id) => {
    Swal.fire({
        title: "Hapus Slip Gaji?",
        text: "Data yang dihapus tidak bisa dikembalikan!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Ya, Hapus"
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await api.delete(`/payroll/${id}`);
                Swal.fire("Terhapus!", "Data gaji telah dihapus.", "success");
                fetchData(); // Refresh data
            } catch (error) {
                Swal.fire("Gagal", "Terjadi kesalahan server.", "error");
            }
        }
    });
  };

  // --- LOGIC EDIT ---
  const handleEditClick = (slip) => {
      // Masukkan data ke state edit (format angka jadi string ribuan dulu)
      setEditSlip({
          ...slip,
          basic_salary: formatRupiahInput(slip.basic_salary),
          allowance_transport: formatRupiahInput(slip.allowance_transport),
          allowance_meal: formatRupiahInput(slip.allowance_meal),
          allowance_other: formatRupiahInput(slip.allowance_other),
          deduction_tax: formatRupiahInput(slip.deduction_tax),
          deduction_insurance: formatRupiahInput(slip.deduction_insurance),
          deduction_other: formatRupiahInput(slip.deduction_other),
      });
  };

  const handleEditChange = (e) => {
      const { name, value } = e.target;
      const rawValue = value.replace(/[^0-9]/g, ''); // Hanya ambil angka
      if (rawValue) {
          setEditSlip({ ...editSlip, [name]: new Intl.NumberFormat('id-ID').format(rawValue) });
      } else {
          setEditSlip({ ...editSlip, [name]: "" });
      }
  };

  const handleSaveEdit = async (e) => {
      e.preventDefault();
      setIsSaving(true);

      // Kembalikan ke angka murni untuk dikirim ke backend
      const parse = (val) => Number(String(val).replace(/\./g, ''));
      
      const payload = {
          basic_salary: parse(editSlip.basic_salary),
          allowance_transport: parse(editSlip.allowance_transport),
          allowance_meal: parse(editSlip.allowance_meal),
          allowance_other: parse(editSlip.allowance_other),
          deduction_tax: parse(editSlip.deduction_tax),
          deduction_insurance: parse(editSlip.deduction_insurance),
          deduction_other: parse(editSlip.deduction_other),
      };

      try {
          await api.put(`/payroll/${editSlip.id}`, payload);
          Swal.fire("Berhasil", "Data gaji diperbarui!", "success");
          setEditSlip(null); // Tutup Modal
          fetchData(); // Refresh
      } catch (error) {
          Swal.fire("Gagal", "Gagal update data.", "error");
      } finally {
          setIsSaving(false);
      }
  };

  // --- HELPER FORMAT ---
  const formatRupiah = (num) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);
  const formatRupiahInput = (num) => new Intl.NumberFormat('id-ID').format(num); // Tanpa Rp, hanya titik

  const filteredPayslips = payslips.filter(slip => {
      const nameToCheck = slip.full_name || user.name || "";
      const matchName = nameToCheck.toLowerCase().includes(searchTerm.toLowerCase());
      const matchDept = selectedDept ? slip.department === selectedDept : true;
      return matchName && matchDept;
  });

  const getEmployeeName = (slip) => slip.full_name || user.name || user.full_name;
  const getEmployeeID = (slip) => slip.employee_id || user.employee_id || `EMP-${String(slip.user_id).padStart(3, '0')}`;
  const handlePrint = () => window.print();

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800 selection:bg-indigo-100 relative overflow-hidden">
      <Sidebar />

      <main className="flex-1 md:ml-64 p-4 md:p-8 mt-16 md:mt-0 transition-all duration-300 relative z-10 print:m-0 print:p-0">
        
        {/* HEADER (Sembunyi saat print) */}
        <div className="mb-8 print:hidden">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 mr-4">
                            <FontAwesomeIcon icon={faFileInvoiceDollar} className="text-xl"/>
                        </div>
                        Arsip Slip Gaji
                    </h1>
                    <p className="text-gray-500 mt-2 ml-16">Kelola dan lihat riwayat penggajian.</p>
                </div>
                
                <button onClick={() => setShowValues(!showValues)} className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-xl shadow-sm border border-gray-200 text-gray-600 hover:text-indigo-600 transition active:scale-95">
                    <FontAwesomeIcon icon={showValues ? faEyeSlash : faEye} />
                    <span className="text-sm font-bold">{showValues ? "Sembunyikan Nominal" : "Tampilkan Nominal"}</span>
                </button>
            </div>

            {isAdmin && (
                <div className="flex space-x-1 bg-gray-200/50 p-1 rounded-xl mb-6 w-fit">
                    <button onClick={() => { setActiveTab('personal'); setSearchTerm(""); }} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'personal' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                        <FontAwesomeIcon icon={faUserTie} /> Slip Gaji Saya
                    </button>
                    <button onClick={() => { setActiveTab('all'); setSearchTerm(""); }} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                        <FontAwesomeIcon icon={faUsers} /> Data Karyawan Lain
                    </button>
                </div>
            )}

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <FontAwesomeIcon icon={faSearch} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/>
                    <input type="text" placeholder={activeTab === 'all' ? "Cari nama karyawan..." : "Cari bulan..."} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"/>
                </div>
                {activeTab === 'all' && (
                    <div className="relative w-full md:w-64">
                        <FontAwesomeIcon icon={faFilter} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/>
                        <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm appearance-none cursor-pointer">
                            <option value="">Semua Departemen</option>
                            {departments.map((dept, idx) => (<option key={idx} value={dept}>{dept}</option>))}
                        </select>
                    </div>
                )}
            </div>
        </div>

        {/* LIST KARTU GAJI */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:hidden">
            {loading ? ( <div className="col-span-full text-center py-20 text-gray-400">Memuat data...</div> ) : filteredPayslips.length === 0 ? ( <div className="col-span-full flex flex-col items-center justify-center p-16 bg-white/60 backdrop-blur-md rounded-3xl border border-dashed border-gray-300 text-gray-400"><p>Tidak ada data slip gaji.</p></div> ) : (
                filteredPayslips.map((slip) => (
                    <div key={slip.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:shadow-indigo-100 hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
                        
                        {/* TOMBOL EDIT & HAPUS (Hanya muncul jika Admin sedang di tab 'all') */}
                        {activeTab === 'all' && isAdmin && (
                            <div className="absolute top-4 right-4 flex gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={(e) => { e.stopPropagation(); handleEditClick(slip); }} className="w-8 h-8 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center hover:bg-yellow-200" title="Edit">
                                    <FontAwesomeIcon icon={faEdit} />
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); handleDelete(slip.id); }} className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center hover:bg-red-200" title="Hapus">
                                    <FontAwesomeIcon icon={faTrash} />
                                </button>
                            </div>
                        )}

                        <div onClick={() => setSelectedSlip(slip)} className="cursor-pointer">
                            <div className="flex justify-between items-start mb-4 relative z-10">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Periode</p>
                                    <h3 className="text-lg font-bold text-gray-800">{slip.month} {slip.year}</h3>
                                </div>
                                <span className="bg-green-50 text-green-600 border border-green-100 px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1">
                                    <FontAwesomeIcon icon={faCheckCircle}/> PAID
                                </span>
                            </div>

                            {activeTab === 'all' && (
                                <div className="mb-4">
                                    <p className="text-xs text-gray-400 font-bold uppercase mb-1">Karyawan</p>
                                    <p className="font-bold text-gray-800 text-sm flex items-center gap-2">
                                        <FontAwesomeIcon icon={faUserTie} className="text-indigo-500"/> {getEmployeeName(slip)}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-0.5">{slip.department || '-'}</p>
                                </div>
                            )}

                            <div className="mb-6 relative z-10">
                                <p className="text-xs text-gray-400 font-bold uppercase mb-1">Take Home Pay</p>
                                <h2 className={`text-3xl font-extrabold text-indigo-900 tracking-tight transition-all duration-300 ${showValues ? '' : 'blur-md select-none opacity-50'}`}>
                                    {showValues ? formatRupiah(slip.net_salary) : "Rp ••••••••"}
                                </h2>
                            </div>

                            <div className="border-t border-gray-50 pt-4 flex justify-between items-center text-sm">
                                <span className="text-indigo-600 font-bold group-hover:underline">Lihat Detail</span>
                                <div className="w-8 h-8 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition">
                                    <FontAwesomeIcon icon={faFileInvoiceDollar} />
                                </div>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>

        {/* --- MODAL EDIT (BARU) --- */}
        {editSlip && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn print:hidden">
                <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <h3 className="font-bold text-lg text-gray-800">Edit Gaji: {getEmployeeName(editSlip)}</h3>
                        <button onClick={() => setEditSlip(null)} className="text-gray-400 hover:text-red-500"><FontAwesomeIcon icon={faTimes} size="lg"/></button>
                    </div>
                    <form onSubmit={handleSaveEdit} className="p-6 overflow-y-auto custom-scrollbar">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <h4 className="text-sm font-bold text-green-600 uppercase border-b pb-1">Pendapatan</h4>
                                {['basic_salary', 'allowance_transport', 'allowance_meal', 'allowance_other'].map((field) => (
                                    <div key={field}>
                                        <label className="block text-xs font-bold text-gray-500 mb-1 capitalize">{field.replace('allowance_', '').replace('basic_salary', 'Gaji Pokok')}</label>
                                        <input type="text" name={field} value={editSlip[field]} onChange={handleEditChange} className="w-full p-2 bg-green-50 border border-green-100 rounded-lg text-sm font-bold text-gray-700 outline-none focus:ring-1 focus:ring-green-500"/>
                                    </div>
                                ))}
                            </div>
                            <div className="space-y-3">
                                <h4 className="text-sm font-bold text-red-600 uppercase border-b pb-1">Potongan</h4>
                                {['deduction_tax', 'deduction_insurance', 'deduction_other'].map((field) => (
                                    <div key={field}>
                                        <label className="block text-xs font-bold text-gray-500 mb-1 capitalize">{field.replace('deduction_', '')}</label>
                                        <input type="text" name={field} value={editSlip[field]} onChange={handleEditChange} className="w-full p-2 bg-red-50 border border-red-100 rounded-lg text-sm font-bold text-gray-700 outline-none focus:ring-1 focus:ring-red-500"/>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end gap-3">
                            <button type="button" onClick={() => setEditSlip(null)} className="px-5 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 font-bold text-sm">Batal</button>
                            <button type="submit" disabled={isSaving} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-lg flex items-center gap-2">
                                {isSaving ? <FontAwesomeIcon icon={faSpinner} spin/> : <><FontAwesomeIcon icon={faSave}/> Simpan</>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* --- MODAL PREVIEW / CETAK --- */}
        {selectedSlip && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0 print:static print:bg-white print:block">
                <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm print:hidden" onClick={() => setSelectedSlip(null)}></div>
                <div className="relative bg-white w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden animate-fadeIn print:shadow-none print:w-full print:max-w-none print:rounded-none print:h-auto">
                    <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 print:hidden">
                        <h3 className="font-bold text-gray-700">Preview Slip Gaji</h3>
                        <div className="flex gap-3">
                            <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm transition shadow-lg shadow-indigo-200">
                                <FontAwesomeIcon icon={faPrint}/> Cetak / PDF
                            </button>
                            <button onClick={() => setSelectedSlip(null)} className="w-9 h-9 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 flex items-center justify-center transition">
                                <FontAwesomeIcon icon={faTimes}/>
                            </button>
                        </div>
                    </div>
                    {/* Isi Slip Gaji (Sama seperti sebelumnya) */}
                    <div className="p-12 print:p-0 print:m-0 h-[80vh] overflow-y-auto print:h-auto print:overflow-visible custom-scrollbar">
                        <div className="max-w-2xl mx-auto print:max-w-none">
                            <div className="flex justify-between items-start mb-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-gray-900 text-white flex items-center justify-center rounded-xl text-3xl print:text-black print:bg-transparent print:border print:border-black">
                                        <FontAwesomeIcon icon={faBuilding}/>
                                    </div>
                                    <div>
                                        <h1 className="text-xl font-black text-gray-900 uppercase tracking-widest leading-none">PT. PERUSAHAAN ANDA</h1>
                                        <p className="text-xs text-gray-500 mt-1 font-medium">Jl. Jend. Sudirman Kav. 1, Jakarta</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Slip Gaji / Payslip</p>
                                    <p className="text-xl font-black text-gray-800 border-b-2 border-gray-900 inline-block pb-1">{selectedSlip.month} {selectedSlip.year}</p>
                                </div>
                            </div>
                            <div className="flex justify-between items-end mb-8 border-b border-gray-100 pb-6">
                                 <div><p className="text-[10px] text-gray-400 uppercase font-bold mb-1">ID Karyawan</p><p className="font-bold text-gray-800 text-base">{getEmployeeID(selectedSlip)}</p></div>
                                 <div><p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Nama Karyawan</p><p className="font-bold text-gray-800 text-base">{getEmployeeName(selectedSlip)}</p></div>
                                 <div className="text-right"><span className="bg-green-100 text-green-700 px-3 py-1 rounded-md text-xs font-bold border border-green-200 print:border-black print:text-black">LUNAS / PAID</span></div>
                            </div>
                            <div className="mb-2">
                                <div className="grid grid-cols-12 bg-gray-50 border-y border-gray-200 py-3 px-4 print:bg-gray-100">
                                    <div className="col-span-8 font-bold text-xs text-gray-500 uppercase tracking-wider">Deskripsi</div>
                                    <div className="col-span-4 text-right font-bold text-xs text-gray-500 uppercase tracking-wider">Nominal (IDR)</div>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    <div className="grid grid-cols-12 py-3 px-4 items-center"><div className="col-span-8 text-sm font-medium text-gray-700">Gaji Pokok</div><div className="col-span-4 text-right text-sm font-bold text-gray-800">{formatRupiah(selectedSlip.basic_salary)}</div></div>
                                    <div className="grid grid-cols-12 py-3 px-4 items-center"><div className="col-span-8 text-sm font-medium text-gray-700">Tunj. Transport</div><div className="col-span-4 text-right text-sm font-bold text-gray-800">{formatRupiah(selectedSlip.allowance_transport)}</div></div>
                                    <div className="grid grid-cols-12 py-3 px-4 items-center"><div className="col-span-8 text-sm font-medium text-gray-700">Tunj. Makan</div><div className="col-span-4 text-right text-sm font-bold text-gray-800">{formatRupiah(selectedSlip.allowance_meal)}</div></div>
                                    <div className="grid grid-cols-12 py-3 px-4 items-center"><div className="col-span-8 text-sm font-medium text-gray-700">Tunj. Lainnya</div><div className="col-span-4 text-right text-sm font-bold text-gray-800">{formatRupiah(selectedSlip.allowance_other)}</div></div>
                                    <div className="grid grid-cols-12 py-3 px-4 items-center bg-red-50/30 print:bg-transparent"><div className="col-span-8 text-sm font-medium text-red-600">Potongan Pajak (PPH 21)</div><div className="col-span-4 text-right text-sm font-bold text-red-600">({formatRupiah(selectedSlip.deduction_tax)})</div></div>
                                    <div className="grid grid-cols-12 py-3 px-4 items-center bg-red-50/30 print:bg-transparent"><div className="col-span-8 text-sm font-medium text-red-600">BPJS / Asuransi</div><div className="col-span-4 text-right text-sm font-bold text-red-600">({formatRupiah(selectedSlip.deduction_insurance)})</div></div>
                                </div>
                            </div>
                            <div className="bg-gray-900 text-white rounded-lg p-6 flex justify-between items-center mb-12 print:bg-gray-200 print:text-black print:border print:border-black">
                                <div><p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 print:text-black">Total Diterima</p><p className="text-[10px] text-gray-500 print:text-gray-600">Net Salary (Take Home Pay)</p></div>
                                <div className="text-3xl font-black tracking-tight">{formatRupiah(selectedSlip.net_salary)}</div>
                            </div>
                            <div className="flex justify-between px-4 mt-8 print:mt-16">
                                <div className="text-center"><p className="text-xs text-gray-400 mb-16 uppercase tracking-wider">Penerima</p><p className="text-sm font-bold text-gray-800 border-b border-gray-300 pb-1 inline-block min-w-[160px]">( {getEmployeeName(selectedSlip)} )</p></div>
                                <div className="text-center"><p className="text-xs text-gray-400 mb-1">Jakarta, {new Date().toLocaleDateString('id-ID')}</p><p className="text-xs text-gray-400 mb-16 uppercase tracking-wider">Finance / HRD</p><p className="text-sm font-bold text-gray-800 border-b border-gray-300 pb-1 inline-block min-w-[160px]">( Finance Manager )</p></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </main>
    </div>
  );
}

export default MyPayslips;