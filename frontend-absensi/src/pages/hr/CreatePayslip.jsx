import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axiosInstance";
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
    faSave, faCalculator, faMoneyBillWave, faUser, faBuilding, 
    faCalendarAlt, faPlusCircle, faMinusCircle, faFileInvoiceDollar,
    faSpinner
} from "@fortawesome/free-solid-svg-icons";

const CreatePayslip = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State Form
  const [formData, setFormData] = useState({
    user_id: "",
    month: new Date().toLocaleString('id-ID', { month: 'long' }), 
    year: new Date().getFullYear(),
    
    // PEMASUKAN (Disimpan sebagai string terformat "1.000.000")
    basic_salary: "",
    allowance_transport: "",
    allowance_meal: "",
    allowance_other: "",

    // POTONGAN
    deduction_tax: "",
    deduction_insurance: "",
    deduction_other: ""
  });

  const [netSalary, setNetSalary] = useState(0);

  // Load Karyawan
  useEffect(() => {
    const fetchEmp = async () => {
        setLoading(true);
        try {
            const res = await api.get("/payroll/employees");
            setEmployees(res.data);
        } catch (error) {
            console.error("Gagal load karyawan");
        } finally {
            setLoading(false);
        }
    };
    fetchEmp();
  }, []);

  // Helper: Hapus titik untuk kalkulasi
  const parseAmount = (val) => Number(val ? val.replace(/\./g, '') : 0);

  // Hitung Otomatis Net Salary
  useEffect(() => {
    const income = 
        parseAmount(formData.basic_salary) + 
        parseAmount(formData.allowance_transport) + 
        parseAmount(formData.allowance_meal) + 
        parseAmount(formData.allowance_other);
    
    const outcome = 
        parseAmount(formData.deduction_tax) + 
        parseAmount(formData.deduction_insurance) + 
        parseAmount(formData.deduction_other);

    setNetSalary(income - outcome);
  }, [formData]);

  // Format Rupiah Saat Mengetik
  const handleAmountChange = (e) => {
    const { name, value } = e.target;
    // Hanya ambil angka
    const rawValue = value.replace(/[^0-9]/g, '');
    
    if (rawValue) {
        // Format ke Rupiah (Ribuan)
        const formatted = new Intl.NumberFormat('id-ID').format(rawValue);
        setFormData({ ...formData, [name]: formatted });
    } else {
        setFormData({ ...formData, [name]: "" });
    }
  };

  // Handle Input Biasa (Select, Text)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.user_id) return Swal.fire("Error", "Pilih karyawan dulu", "error");

    setIsSubmitting(true);
    
    // Bersihkan format titik sebelum kirim ke backend
    const payload = {
        ...formData,
        basic_salary: parseAmount(formData.basic_salary),
        allowance_transport: parseAmount(formData.allowance_transport),
        allowance_meal: parseAmount(formData.allowance_meal),
        allowance_other: parseAmount(formData.allowance_other),
        deduction_tax: parseAmount(formData.deduction_tax),
        deduction_insurance: parseAmount(formData.deduction_insurance),
        deduction_other: parseAmount(formData.deduction_other),
    };

    try {
        await api.post("/payroll/create", payload);
        
        Swal.fire({
            title: "Berhasil!",
            text: "Slip gaji berhasil diterbitkan dan dikirim ke karyawan.",
            icon: "success",
            confirmButtonColor: "#4F46E5"
        });

        // Reset Form
        setFormData({ 
            ...formData, 
            basic_salary: "", allowance_transport: "", allowance_meal: "", allowance_other: "", 
            deduction_tax: "", deduction_insurance: "", deduction_other: "" 
        });
    } catch (error) {
        Swal.fire("Gagal", "Terjadi kesalahan server", "error");
    } finally {
        setIsSubmitting(false);
    }
  };

  const formatRp = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800 selection:bg-indigo-100">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0">
        
        {/* HEADER */}
        <div className="mb-10">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-indigo-200">
                    <FontAwesomeIcon icon={faFileInvoiceDollar} />
                </div>
                Input Gaji (Payroll)
            </h1>
            <p className="text-gray-500 mt-2 ml-16">Hitung dan terbitkan slip gaji karyawan periode ini.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            
            {/* KOLOM KIRI (DATA & INPUT) */}
            <div className="xl:col-span-2 space-y-8">
                
                {/* 1. DATA PENERIMA (CARD) */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
                    
                    <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-3 text-lg">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><FontAwesomeIcon icon={faUser}/></div>
                        Data Penerima
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nama Karyawan</label>
                            <div className="relative">
                                <select 
                                    name="user_id" 
                                    value={formData.user_id} 
                                    onChange={handleChange} 
                                    required 
                                    className="w-full p-4 pl-5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-700 appearance-none cursor-pointer hover:bg-gray-100 transition"
                                >
                                    <option value="">-- Pilih Karyawan --</option>
                                    {employees.map(emp => (
                                        <option key={emp.id} value={emp.id}>{emp.full_name} &bull; {emp.role}</option>
                                    ))}
                                </select>
                                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                                    <FontAwesomeIcon icon={faUser} />
                                </div>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Bulan</label>
                                <div className="relative">
                                    <select name="month" value={formData.month} onChange={handleChange} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl font-medium appearance-none focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer">
                                        {["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"].map(m => (
                                            <option key={m} value={m}>{m}</option>
                                        ))}
                                    </select>
                                    <FontAwesomeIcon icon={faCalendarAlt} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tahun</label>
                                <input type="number" name="year" value={formData.year} onChange={handleChange} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl font-bold text-center focus:ring-2 focus:ring-indigo-500 outline-none"/>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. PENDAPATAN & POTONGAN (GRID) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* CARD PENDAPATAN */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col h-full">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-50">
                            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><FontAwesomeIcon icon={faPlusCircle}/></div>
                            <h3 className="font-bold text-gray-800 text-lg">Pendapatan</h3>
                        </div>

                        <div className="space-y-5 flex-1">
                            <div>
                                <label className="block text-xs font-bold text-emerald-600 uppercase mb-1">Gaji Pokok</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">Rp</span>
                                    <input 
                                        type="text" 
                                        name="basic_salary" 
                                        value={formData.basic_salary} 
                                        onChange={handleAmountChange} 
                                        placeholder="0" 
                                        className="w-full p-3 pl-12 bg-emerald-50/50 border border-emerald-100 rounded-xl font-bold text-gray-800 focus:ring-2 focus:ring-emerald-400 outline-none transition"
                                    />
                                </div>
                            </div>

                            {['allowance_transport', 'allowance_meal', 'allowance_other'].map((field, idx) => (
                                <div key={field}>
                                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                                        {field === 'allowance_transport' ? 'Tunj. Transport' : field === 'allowance_meal' ? 'Tunj. Makan' : 'Tunj. Lainnya'}
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
                                        <input 
                                            type="text" 
                                            name={field} 
                                            value={formData[field]} 
                                            onChange={handleAmountChange} 
                                            placeholder="0" 
                                            className="w-full p-3 pl-12 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-700 focus:ring-2 focus:ring-emerald-400 outline-none transition focus:bg-white"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* CARD POTONGAN */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col h-full">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-50">
                            <div className="p-2 bg-red-100 text-red-600 rounded-lg"><FontAwesomeIcon icon={faMinusCircle}/></div>
                            <h3 className="font-bold text-gray-800 text-lg">Potongan</h3>
                        </div>

                        <div className="space-y-5 flex-1">
                            {['deduction_tax', 'deduction_insurance', 'deduction_other'].map((field) => (
                                <div key={field}>
                                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                                        {field === 'deduction_tax' ? 'PPH 21 (Pajak)' : field === 'deduction_insurance' ? 'BPJS / Asuransi' : 'Potongan Lain'}
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-red-300 text-sm">Rp</span>
                                        <input 
                                            type="text" 
                                            name={field} 
                                            value={formData[field]} 
                                            onChange={handleAmountChange} 
                                            placeholder="0" 
                                            className="w-full p-3 pl-12 bg-red-50/30 border border-red-100 rounded-xl font-medium text-red-600 focus:ring-2 focus:ring-red-400 outline-none transition focus:bg-white"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        {/* Ilustrasi Kosong Biar Rapi (Opsional) */}
                        <div className="flex-1 flex items-end justify-center pt-6 opacity-30">
                            <FontAwesomeIcon icon={faMoneyBillWave} className="text-6xl text-red-200"/>
                        </div>
                    </div>
                </div>
            </div>

            {/* KOLOM KANAN: RINGKASAN STICKY */}
            <div className="xl:col-span-1">
                <div className="bg-white p-8 rounded-3xl shadow-lg border border-indigo-100 sticky top-24">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-3 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-300">
                            <FontAwesomeIcon icon={faCalculator} />
                        </div>
                        <div>
                            <h3 className="font-extrabold text-gray-800 text-lg">Ringkasan</h3>
                            <p className="text-xs text-gray-400">Estimasi gaji bersih</p>
                        </div>
                    </div>

                    <div className="space-y-4 mb-8">
                        <div className="flex justify-between text-sm text-gray-500">
                            <span>Total Pendapatan</span>
                            <span className="font-bold text-emerald-600">
                                + {formatRp(
                                    parseAmount(formData.basic_salary) + 
                                    parseAmount(formData.allowance_transport) + 
                                    parseAmount(formData.allowance_meal) + 
                                    parseAmount(formData.allowance_other)
                                )}
                            </span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-500">
                            <span>Total Potongan</span>
                            <span className="font-bold text-red-500">
                                - {formatRp(
                                    parseAmount(formData.deduction_tax) + 
                                    parseAmount(formData.deduction_insurance) + 
                                    parseAmount(formData.deduction_other)
                                )}
                            </span>
                        </div>
                        <div className="border-t border-dashed border-gray-200 my-4"></div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Net Salary</span>
                        </div>
                        <div className="text-right">
                            <span className="text-3xl font-black text-indigo-700 tracking-tight block">
                                {formatRp(netSalary)}
                            </span>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition transform active:scale-[0.98] flex items-center justify-center gap-3"
                    >
                        {isSubmitting ? (
                            <><FontAwesomeIcon icon={faSpinner} spin/> Memproses...</>
                        ) : (
                            <><FontAwesomeIcon icon={faSave}/> Simpan & Terbitkan</>
                        )}
                    </button>
                    
                    <p className="text-[10px] text-center text-gray-400 mt-4 px-4 leading-relaxed">
                        Pastikan semua data sudah benar sebelum diterbitkan. Data yang sudah disimpan tidak dapat diedit oleh karyawan.
                    </p>
                </div>
            </div>

        </form>
      </main>
    </div>
  );
};

export default CreatePayslip;