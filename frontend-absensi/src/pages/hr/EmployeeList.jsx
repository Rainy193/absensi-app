import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axiosInstance";
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
    faPlus, faSearch, faTimes, faSave, 
    faTrash, faEdit, faCheckCircle, faBan, faKey // <--- Tambah Icon Kunci
} from "@fortawesome/free-solid-svg-icons";

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // State Modal
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false); 
  const [editId, setEditId] = useState(null);

  // Form Data
  const [formData, setFormData] = useState({
      nik: '',          
      full_name: '', 
      email: '', 
      password: '', 
      role: 'Staff',    
      department: ''    
  });

  // State Departemen
  const [dbDepartments, setDbDepartments] = useState([]);

  useEffect(() => {
    fetchEmployees();
    fetchDepartments(); 
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await api.get("/hr/employees");
      setEmployees(res.data);
    } catch (error) {
      console.error("Gagal ambil data karyawan", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
        const res = await api.get("/departments");
        setDbDepartments(res.data);
    } catch (error) {
        setDbDepartments([]); 
    }
  };

  // --- HANDLERS UTAMA ---

  // 1. Submit Form (Create / Edit)
  const handleSubmit = async (e) => {
      e.preventDefault();
      try {
          Swal.fire({ title: 'Menyimpan...', didOpen: () => Swal.showLoading() });
          
          if (isEditMode) {
              await api.put(`/hr/employees/${editId}`, {
                  nik: formData.nik,
                  full_name: formData.full_name,
                  email: formData.email,
                  role: formData.role,
                  department: formData.department
              });
              Swal.fire('Berhasil', 'Data karyawan diperbarui.', 'success');
          } else {
              await api.post("/hr/employees", formData); 
              Swal.fire('Berhasil', 'Karyawan baru terdaftar.', 'success');
          }
          
          closeModal();
          fetchEmployees();

      } catch (error) {
          const msg = error.response?.data?.message || 'Terjadi kesalahan.';
          Swal.fire('Gagal', msg, 'error');
      }
  };

  // 2. Delete Employee
  const handleDelete = (id, name) => {
      Swal.fire({
          title: `Hapus ${name}?`,
          text: "Data tidak bisa dikembalikan!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#d33',
          confirmButtonText: 'Ya, Hapus'
      }).then(async (result) => {
          if (result.isConfirmed) {
              try {
                  await api.delete(`/hr/employees/${id}`);
                  Swal.fire('Terhapus!', 'Data karyawan telah dihapus.', 'success');
                  fetchEmployees();
              } catch (error) {
                  Swal.fire('Gagal', 'Gagal menghapus data.', 'error');
              }
          }
      });
  };

  // 3. Toggle Status (Active/Inactive)
  const handleToggleStatus = async (id, currentStatus) => {
      const action = currentStatus ? "Non-aktifkan" : "Aktifkan";
      try {
          await api.patch(`/hr/employees/${id}/status`);
          setEmployees(employees.map(emp => 
              emp.id === id ? { ...emp, is_active: !currentStatus } : emp
          ));
          
          const toast = Swal.mixin({
            toast: true, position: 'top-end', showConfirmButton: false, timer: 3000
          });
          toast.fire({ icon: 'success', title: `Berhasil ${action} akun` });

      } catch (error) {
          Swal.fire('Gagal', 'Gagal mengubah status.', 'error');
      }
  };

  // 4. RESET PASSWORD (FITUR BARU)
  const handleResetPassword = (emp) => {
    Swal.fire({
      title: `Reset Password: ${emp.name}`,
      text: "Masukkan password baru untuk user ini:",
      input: 'text', 
      inputPlaceholder: 'Contoh: 123456',
      showCancelButton: true,
      confirmButtonText: 'Reset Password',
      confirmButtonColor: '#d33',
      cancelButtonText: 'Batal',
      preConfirm: (pass) => {
          if (!pass || pass.length < 6) {
              Swal.showValidationMessage('Password minimal 6 karakter');
          }
          return pass;
      }
    }).then(async (result) => {
      if (result.isConfirmed && result.value) {
        try {
            // Panggil API Backend (Auth Routes)
            await api.post("/auth/admin/force-reset-password", { 
                user_id: emp.id, 
                new_password: result.value 
            });

            Swal.fire("Berhasil", "Password karyawan telah diubah.", "success");
        } catch (err) {
            Swal.fire("Gagal", err.response?.data?.message || "Terjadi kesalahan server.", "error");
        }
      }
    });
  };

  // --- MODAL HANDLERS ---
  const openEditModal = (emp) => {
      setIsEditMode(true);
      setEditId(emp.id);
      setFormData({
          nik: emp.nik || '',
          full_name: emp.name, 
          email: emp.email,
          role: emp.role,
          department: emp.department || '',
          password: '' 
      });
      setShowModal(true);
  };

  const closeModal = () => {
      setShowModal(false);
      setIsEditMode(false);
      setEditId(null);
      setFormData({ nik: '', full_name: '', email: '', password: '', role: 'Staff', department: '' });
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.employee_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex bg-gray-50 min-h-screen font-sans text-gray-800">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Data Karyawan</h1>
                <p className="text-gray-500">Kelola akses dan data pegawai.</p>
            </div>
            <button 
                onClick={() => { setIsEditMode(false); setShowModal(true); }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold shadow-md flex items-center gap-2"
            >
                <FontAwesomeIcon icon={faPlus} /> Tambah Pegawai
            </button>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex items-center gap-4">
            <FontAwesomeIcon icon={faSearch} className="text-gray-400 ml-2" />
            <input 
                type="text" 
                placeholder="Cari nama, ID, atau email..." 
                className="w-full bg-transparent outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>

        {/* Tabel */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-200">
                        <tr>
                            <th className="p-4">Pegawai</th>
                            <th className="p-4">ID & Role</th>
                            <th className="p-4">Status Akun</th>
                            <th className="p-4 text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? <tr><td colSpan="4" className="p-8 text-center">Loading...</td></tr> : 
                         filteredEmployees.length === 0 ? <tr><td colSpan="4" className="p-8 text-center text-gray-400">Data tidak ditemukan.</td></tr> :
                         filteredEmployees.map((emp) => (
                            <tr key={emp.id} className="hover:bg-gray-50">
                                <td className="p-4 flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-gray-500 overflow-hidden ${!emp.is_active ? 'grayscale opacity-50' : ''} bg-gray-200`}>
                                        {emp.foto_url ? <img src={emp.foto_url} className="w-full h-full object-cover" alt=""/> : emp.name?.charAt(0)}
                                    </div>
                                    <div>
                                        <p className={`font-bold ${!emp.is_active ? 'text-gray-400' : 'text-gray-900'}`}>{emp.name}</p>
                                        <p className="text-xs text-gray-500">{emp.department}</p>
                                        <p className="text-[10px] text-gray-400">NIK: {emp.nik || '-'}</p>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <p className="font-medium text-blue-600 font-mono">{emp.employee_id}</p>
                                    <span className="text-xs text-gray-400">{emp.role}</span>
                                </td>
                                <td className="p-4">
                                    {emp.is_active ? (
                                        <button 
                                            onClick={() => handleToggleStatus(emp.id, true)}
                                            className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold hover:bg-red-100 hover:text-red-600 transition group"
                                        >
                                            <span className="group-hover:hidden flex items-center gap-1"><FontAwesomeIcon icon={faCheckCircle} /> Active</span>
                                            <span className="hidden group-hover:flex items-center gap-1"><FontAwesomeIcon icon={faBan} /> Nonaktifkan?</span>
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={() => handleToggleStatus(emp.id, false)}
                                            className="flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold hover:bg-green-100 hover:text-green-700 transition animate-pulse"
                                        >
                                            <FontAwesomeIcon icon={faCheckCircle} /> Setujui / Aktifkan
                                        </button>
                                    )}
                                </td>
                                <td className="p-4 text-center">
                                    <div className="flex justify-center gap-2">
                                        
                                        {/* EDIT BUTTON */}
                                        <button onClick={() => openEditModal(emp)} className="w-8 h-8 rounded-lg bg-gray-100 text-blue-600 hover:bg-blue-100 transition flex items-center justify-center" title="Edit Data">
                                            <FontAwesomeIcon icon={faEdit} size="sm" />
                                        </button>

                                        {/* RESET PASSWORD BUTTON (BARU) */}
                                        <button 
                                            onClick={() => handleResetPassword(emp)} 
                                            className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 hover:bg-orange-200 transition flex items-center justify-center"
                                            title="Reset Password"
                                        >
                                            <FontAwesomeIcon icon={faKey} size="sm" />
                                        </button>

                                        {/* DELETE BUTTON */}
                                        <button onClick={() => handleDelete(emp.id, emp.name)} className="w-8 h-8 rounded-lg bg-red-100 text-red-500 hover:bg-red-200 transition flex items-center justify-center" title="Hapus User">
                                            <FontAwesomeIcon icon={faTrash} size="sm" />
                                        </button>

                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* --- MODAL FORM --- */}
        {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <h3 className="text-lg font-bold">{isEditMode ? "Edit Pegawai" : "Tambah Pegawai Baru"}</h3>
                        <button onClick={closeModal}><FontAwesomeIcon icon={faTimes} className="text-gray-400 hover:text-red-500"/></button>
                    </div>
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        
                        {!isEditMode && (
                            <div className="p-3 bg-blue-50 text-blue-800 rounded-xl text-sm font-bold border border-blue-100 text-center">
                                ID Karyawan (SIBPP-XXX) akan digenerate otomatis.
                            </div>
                        )}

                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">NIK</label>
                            <input 
                                type="text" 
                                required 
                                className="w-full p-2 border rounded-lg"
                                placeholder="Contoh: 64710..."
                                value={formData.nik} 
                                onChange={e => setFormData({...formData, nik: e.target.value})} 
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Role</label>
                                <select className="w-full p-2 border rounded-lg bg-white" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                                    <option value="Staff">Staff</option>
                                    <option value="HR">HR/Admin</option>
                                    <option value="Super Admin">Super Admin</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Departemen</label>
                                <select 
                                    className="w-full p-2 border rounded-lg bg-white" 
                                    value={formData.department} 
                                    onChange={e => setFormData({...formData, department: e.target.value})}
                                    required
                                >
                                    <option value="">-- Pilih --</option>
                                    {dbDepartments.map(dept => (
                                        <option key={dept.id} value={dept.name}>{dept.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Nama Lengkap</label>
                            <input type="text" required className="w-full p-2 border rounded-lg"
                                value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} />
                        </div>
                        
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Email Kantor</label>
                            <input type="email" required className="w-full p-2 border rounded-lg"
                                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                        </div>

                        {!isEditMode && (
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Password Awal</label>
                                <input type="text" required className="w-full p-2 border rounded-lg bg-gray-50"
                                    placeholder="Minimal 6 karakter"
                                    value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                            </div>
                        )}

                        <div className="pt-4 flex justify-end gap-2">
                            <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold flex items-center gap-2">
                                <FontAwesomeIcon icon={faSave} /> {isEditMode ? "Simpan Perubahan" : "Simpan Data"}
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

export default EmployeeList;