import React, { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axiosInstance";
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserShield, faEdit, faSave, faTimes, faCheckCircle, faSpinner } from "@fortawesome/free-solid-svg-icons";

const ManageAccess = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [saving, setSaving] = useState(false);

  // DAFTAR SEMUA IZIN YANG TERSEDIA DI APLIKASI
  const ALL_PERMISSIONS = [
    { category: "Dashboard", items: [
        { key: "view_dashboard", label: "Lihat Dashboard" }
    ]},
    { category: "Aktivitas Karyawan", items: [
        { key: "create_attendance", label: "Absen Masuk/Pulang" },
        { key: "view_attendance", label: "Lihat Riwayat Absen" },
        { key: "create_leave", label: "Ajukan Cuti" },
        { key: "create_overtime", label: "Ajukan Lembur" },
        { key: "create_reimbursement", label: "Ajukan Reimburse" },
        { key: "create_meeting", label: "Booking Ruangan" },
        { key: "view_own_payslip", label: "Lihat Slip Gaji Sendiri" }
    ]},
    { category: "HR Management (Admin)", items: [
        { key: "approve_requests", label: "Approve Cuti/Lembur" },
        { key: "create_payroll", label: "Input Gaji (Create)" },
        { key: "view_all_payrolls", label: "Lihat Gaji Semua Orang" },
        { key: "manage_employees", label: "Kelola Data Karyawan" },
        { key: "manage_departments", label: "Kelola Departemen" },
        { key: "manage_events", label: "Kelola Pengumuman" }
        
    ]},
    { category: "Management Assets", items: [
        { key: "view_assets", label: "Lihat Daftar Aset" },
        { key: "manage_assets", label: "Kelola Aset (Tambah/Hapus)" },
        { key: "create_asset_request", label: "Ajukan Peminjaman" },
        { key: "approve_asset_request", label: "Approve Peminjaman" }
    ]},
    { category: "Helpdesk / Ticketing", items: [
    { key: "create_ticket", label: "Buat Tiket (User)" },
    { key: "view_all_tickets", label: "Lihat Semua Tiket (Admin)" },
    { key: "solve_ticket", label: "Jawab & Selesaikan Tiket" },
    { key: "manage_ticket_categories", label: "Tambah/Hapus Kategori Tiket" }
    ]},
    { category: "Super Admin", items: [
        { key: "manage_access", label: "Atur Hak Akses User" }
    ]}
  ];

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users-access");
      setUsers(res.data);
    } catch (error) {
      console.error("Gagal load users", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (user) => {
    setSelectedUser(user);
    setPermissions(user.access_rights || []);
    setModalOpen(true);
  };

  const togglePermission = (key) => {
    if (permissions.includes(key)) {
      setPermissions(permissions.filter(p => p !== key));
    } else {
      setPermissions([...permissions, key]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/admin/users-access/${selectedUser.id}`, { access_rights: permissions });
      Swal.fire("Sukses", "Hak akses berhasil diperbarui!", "success");
      setModalOpen(false);
      fetchUsers(); // Refresh tabel
    } catch (error) {
      Swal.fire("Gagal", "Terjadi kesalahan server", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0">
        
        <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-900 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg">
                    <FontAwesomeIcon icon={faUserShield} />
                </div>
                Kontrol Hak Akses
            </h1>
            <p className="text-gray-500 mt-2 ml-16">Atur fitur apa saja yang bisa diakses oleh setiap user secara spesifik.</p>
        </div>

        {/* TABEL USER */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-4">Nama User</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Jumlah Izin</th>
                        <th className="px-6 py-4 text-center">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {loading ? <tr><td colSpan="4" className="text-center py-8">Loading...</td></tr> : users.map(user => (
                        <tr key={user.id} className="hover:bg-gray-50 transition">
                            <td className="px-6 py-4 font-bold text-gray-800">{user.full_name}</td>
                            <td className="px-6 py-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${user.role.includes('Admin') ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {user.role}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-gray-500 text-sm">
                                {(user.access_rights || []).length} Fitur Aktif
                            </td>
                            <td className="px-6 py-4 text-center">
                                <button onClick={() => handleEditClick(user)} className="bg-gray-900 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-black transition shadow-lg shadow-gray-300 flex items-center gap-2 mx-auto">
                                    <FontAwesomeIcon icon={faEdit}/> Atur Akses
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* MODAL CHECKBOX */}
        {modalOpen && selectedUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                    
                    {/* Header */}
                    <div className="px-8 py-5 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-xl text-gray-800">Setting Akses: {selectedUser.full_name}</h3>
                            <p className="text-xs text-gray-500">Role: {selectedUser.role}</p>
                        </div>
                        <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-red-500 transition">
                            <FontAwesomeIcon icon={faTimes} size="lg"/>
                        </button>
                    </div>

                    {/* Body (Scrollable) */}
                    <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {ALL_PERMISSIONS.map((group, idx) => (
                                <div key={idx} className="bg-gray-50 p-5 rounded-xl border border-gray-200">
                                    <h4 className="font-bold text-gray-700 mb-4 border-b border-gray-200 pb-2 uppercase text-xs tracking-wider">
                                        {group.category}
                                    </h4>
                                    <div className="space-y-3">
                                        {group.items.map((perm) => (
                                            <label key={perm.key} className="flex items-center gap-3 cursor-pointer group">
                                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition ${permissions.includes(perm.key) ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300'}`}>
                                                    {permissions.includes(perm.key) && <FontAwesomeIcon icon={faCheckCircle} className="text-xs"/>}
                                                </div>
                                                <input 
                                                    type="checkbox" 
                                                    className="hidden" 
                                                    checked={permissions.includes(perm.key)}
                                                    onChange={() => togglePermission(perm.key)}
                                                />
                                                <span className={`text-sm font-medium transition ${permissions.includes(perm.key) ? 'text-gray-900' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                                    {perm.label}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-8 py-5 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
                        <button onClick={() => setModalOpen(false)} className="px-6 py-2.5 rounded-xl text-gray-600 hover:bg-gray-200 font-bold text-sm transition">
                            Batal
                        </button>
                        <button onClick={handleSave} disabled={saving} className="px-8 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-sm shadow-lg transition flex items-center gap-2">
                            {saving ? <FontAwesomeIcon icon={faSpinner} spin/> : <><FontAwesomeIcon icon={faSave}/> Simpan Perubahan</>}
                        </button>
                    </div>
                </div>
            </div>
        )}

      </main>
    </div>
  );
};

export default ManageAccess;