import React, { useState, useEffect } from "react";
// PERBAIKAN DI SINI: Gunakan titik satu (.) bukan titik dua (..)
import api from "./api/axiosInstance"; 

const AdminPayroll = () => {
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Menggunakan api instance yang sudah otomatis bawa token
      const response = await api.get("/admin/payrolls");
      
      console.log("Data Payroll:", response.data);
      setPayrolls(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Gagal ambil data:", err);
      // Pesan error agar user tahu
      setError("Gagal memuat data. Coba Login ulang.");
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Memuat data gaji...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Kelola Gaji (HR)</h1>
          <button 
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded shadow"
            onClick={() => alert("Fitur buat slip gaji belum aktif")}
          >
            + Buat Slip Gaji
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
            {error}
          </div>
        )}

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          {payrolls.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p>Belum ada data gaji.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full leading-normal">
                <thead>
                  <tr className="bg-gray-800 text-white">
                    <th className="px-5 py-3 border-b-2 border-gray-200 text-left text-xs font-semibold uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-5 py-3 border-b-2 border-gray-200 text-left text-xs font-semibold uppercase tracking-wider">
                      Nama Karyawan
                    </th>
                    <th className="px-5 py-3 border-b-2 border-gray-200 text-left text-xs font-semibold uppercase tracking-wider">
                      Periode
                    </th>
                    <th className="px-5 py-3 border-b-2 border-gray-200 text-left text-xs font-semibold uppercase tracking-wider">
                      Gaji Pokok
                    </th>
                    <th className="px-5 py-3 border-b-2 border-gray-200 text-left text-xs font-semibold uppercase tracking-wider">
                      Tunjangan
                    </th>
                    <th className="px-5 py-3 border-b-2 border-gray-200 text-left text-xs font-semibold uppercase tracking-wider">
                      Potongan
                    </th>
                    <th className="px-5 py-3 border-b-2 border-gray-200 text-left text-xs font-semibold uppercase tracking-wider">
                      Total Gaji
                    </th>
                    <th className="px-5 py-3 border-b-2 border-gray-200 text-left text-xs font-semibold uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payrolls.map((payroll) => (
                    <tr key={payroll.id} className="hover:bg-gray-50">
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        {payroll.id}
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm font-semibold">
                        {/* Pastikan field 'user' dan 'name' ada di response backend */}
                        {payroll.user ? payroll.user.name : "User Tidak Ditemukan"}
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        {payroll.payment_date ? new Date(payroll.payment_date).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">
                         Rp {Number(payroll.basic_salary || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm text-green-600">
                         + Rp {Number(payroll.allowances || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm text-red-600">
                         - Rp {Number(payroll.deductions || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm font-bold text-gray-800">
                         Rp {Number(payroll.total_salary || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${payroll.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {payroll.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPayroll;