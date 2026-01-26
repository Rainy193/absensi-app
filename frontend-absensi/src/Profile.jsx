import React, { useState, useEffect, useRef } from "react";
import Sidebar from "./components/Sidebar"; // Pastikan path benar
import api from "./api/axiosInstance";
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, faEnvelope, faPhone, faMapMarkerAlt, 
  faIdCard, faBriefcase, faEdit, faTimes, faSave, faBuilding,
  faLock, faKey // <--- Tambahan Icon
} from '@fortawesome/free-solid-svg-icons';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // --- STATE EDIT PROFILE ---
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
      name: '', no_hp: '', alamat: '', fotoFile: null
  });
  const [previewImage, setPreviewImage] = useState(null);
  const fileInputRef = useRef(null);

  // --- STATE GANTI PASSWORD (BARU) ---
  const [passwords, setPasswords] = useState({
    old_password: "",
    new_password: "",
    confirm_password: ""
  });
  const [passLoading, setPassLoading] = useState(false);

  // --- FETCH DATA ---
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
        const res = await api.get("/auth/me");
        setUser(res.data);
    } catch (error) {
        console.error("Gagal load profile", error);
    } finally {
        setLoading(false);
    }
  };

  // --- HANDLERS EDIT PROFILE ---
  const handleOpenModal = () => {
      setFormData({
          name: user.name || user.full_name || '', 
          no_hp: user.no_hp || '',
          alamat: user.alamat || '',
          fotoFile: null
      });
      setPreviewImage(user.foto_url || null);
      setShowModal(true);
  };

  const handleFileChange = (e) => {
      const file = e.target.files[0];
      if (file) {
          setPreviewImage(URL.createObjectURL(file));
          setFormData({ ...formData, fotoFile: file });
      }
  };

  const handleSaveChanges = async (e) => {
      e.preventDefault();
      try {
          setShowModal(false); 
          
          Swal.fire({
              title: 'Menyimpan...',
              text: 'Mohon tunggu sebentar',
              didOpen: () => Swal.showLoading()
          });

          const dataToSend = new FormData();
          dataToSend.append('name', formData.name);
          dataToSend.append('no_hp', formData.no_hp);
          dataToSend.append('alamat', formData.alamat);
          
          if (formData.fotoFile) {
            dataToSend.append('foto', formData.fotoFile);
          }

          const res = await api.put('/users/profile', dataToSend, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          
          setUser(res.data.user);
          localStorage.setItem('user', JSON.stringify(res.data.user));

          Swal.fire({
              icon: 'success',
              title: 'Berhasil!',
              text: 'Profil Anda telah diperbarui.',
              confirmButtonColor: '#3085d6'
          });

      } catch (error) {
          console.error(error);
          Swal.fire('Gagal', 'Terjadi kesalahan server.', 'error');
          setShowModal(true);
      }
  };

  // --- HANDLERS GANTI PASSWORD (BARU) ---
  const handlePasswordInput = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleSubmitPassword = async (e) => {
    e.preventDefault();

    // 1. Validasi Frontend
    if (passwords.new_password !== passwords.confirm_password) {
        return Swal.fire("Gagal", "Konfirmasi password baru tidak cocok!", "error");
    }
    if (passwords.new_password.length < 6) {
        return Swal.fire("Gagal", "Password baru minimal 6 karakter!", "warning");
    }

    setPassLoading(true);
    try {
        // 2. Kirim Request
        await api.post("/auth/change-password", {
            old_password: passwords.old_password,
            new_password: passwords.new_password
        });

        Swal.fire("Sukses", "Password berhasil diubah! Silakan login ulang nanti.", "success");
        setPasswords({ old_password: "", new_password: "", confirm_password: "" }); // Reset form

    } catch (err) {
        const msg = err.response?.data?.message || "Terjadi kesalahan server";
        Swal.fire("Gagal", msg, "error");
    } finally {
        setPassLoading(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center text-gray-500">Loading Profile...</div>;
  if (!user) return <div className="flex h-screen items-center justify-center text-red-500">Gagal memuat data.</div>;

  const displayName = user.name || user.full_name || "User";
  const initials = displayName.charAt(0).toUpperCase();

  return (
    <div className="flex bg-gray-50 min-h-screen font-sans text-gray-800">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0">
        
        {/* HEADER AREA */}
        <div className="flex justify-between items-center mb-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Profil Saya</h1>
                <p className="text-gray-500">Kelola informasi pribadi dan keamanan akun.</p>
            </div>
            <button 
                onClick={handleOpenModal}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition flex items-center gap-2"
            >
                <FontAwesomeIcon icon={faEdit} /> Edit Profil
            </button>
        </div>

        {/* --- KARTU 1: VIEW PROFIL --- */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-8">
            <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700"></div>
            
            <div className="px-8 pb-8">
                {/* Avatar Section */}
                <div className="relative -mt-16 mb-6 flex justify-between items-end">
                    <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-200 shadow-md flex items-center justify-center overflow-hidden bg-white">
                        {user.foto_url ? (
                            <img src={user.foto_url} alt="Profile" className="w-full h-full object-cover"/>
                        ) : (
                            <span className="text-4xl font-bold text-gray-400">{initials}</span>
                        )}
                    </div>
                    <span className="mb-4 px-4 py-1.5 bg-green-100 text-green-700 rounded-full text-sm font-bold border border-green-200">
                        Active Employee
                    </span>
                </div>

                {/* Main Info */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">{displayName}</h2>
                    <p className="text-gray-500 font-medium">{user.role}</p>
                </div>

                {/* Grid Info Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg"><FontAwesomeIcon icon={faIdCard}/></div>
                            <span className="text-sm font-bold text-gray-500 uppercase">NIK</span>
                        </div>
                        <p className="text-lg font-mono font-semibold text-gray-900 pl-11">{user.nik || '-'}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-yellow-100 text-yellow-600 rounded-lg"><FontAwesomeIcon icon={faBuilding}/></div>
                            <span className="text-sm font-bold text-gray-500 uppercase">Departemen</span>
                        </div>
                        <p className="text-lg font-semibold text-gray-900 pl-11">{user.department || '-'}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><FontAwesomeIcon icon={faBriefcase}/></div>
                            <span className="text-sm font-bold text-gray-500 uppercase">ID Karyawan</span>
                        </div>
                        <p className="text-lg font-semibold text-gray-900 pl-11">{user.employee_id || '-'}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><FontAwesomeIcon icon={faEnvelope}/></div>
                            <span className="text-sm font-bold text-gray-500 uppercase">Email Kantor</span>
                        </div>
                        <p className="text-lg font-semibold text-gray-900 pl-11 truncate">{user.email}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-green-100 text-green-600 rounded-lg"><FontAwesomeIcon icon={faPhone}/></div>
                            <span className="text-sm font-bold text-gray-500 uppercase">Kontak</span>
                        </div>
                        <p className="text-lg font-semibold text-gray-900 pl-11">{user.no_hp || '-'}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg"><FontAwesomeIcon icon={faMapMarkerAlt}/></div>
                            <span className="text-sm font-bold text-gray-500 uppercase">Alamat Domisili</span>
                        </div>
                        <p className="text-lg font-semibold text-gray-900 pl-11">{user.alamat || '-'}</p>
                    </div>
                </div>
            </div>
        </div>

        {/* --- KARTU 2: GANTI PASSWORD (BARU) --- */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-3">
                <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                    <FontAwesomeIcon icon={faLock} />
                </div>
                <h3 className="text-lg font-bold text-gray-800">Keamanan Akun</h3>
            </div>
            
            <div className="p-8">
                <form onSubmit={handleSubmitPassword} className="max-w-2xl">
                    <div className="mb-4">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Password Lama</label>
                        <div className="relative">
                            <span className="absolute left-3 top-3 text-gray-400">
                                <FontAwesomeIcon icon={faKey} />
                            </span>
                            <input 
                                type="password" 
                                name="old_password"
                                value={passwords.old_password}
                                onChange={handlePasswordInput}
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                                placeholder="Masukkan password saat ini"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Password Baru</label>
                            <input 
                                type="password" 
                                name="new_password"
                                value={passwords.new_password}
                                onChange={handlePasswordInput}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                                placeholder="Minimal 6 karakter"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Konfirmasi Password Baru</label>
                            <input 
                                type="password" 
                                name="confirm_password"
                                value={passwords.confirm_password}
                                onChange={handlePasswordInput}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                                placeholder="Ulangi password baru"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button 
                            type="submit" 
                            disabled={passLoading}
                            className="bg-gray-900 hover:bg-black text-white px-6 py-2.5 rounded-xl font-bold transition shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {passLoading ? "Memproses..." : "Ganti Password"}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        {/* --- MODAL EDIT (POP UP) --- */}
        {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
                    
                    {/* Modal Header */}
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <h3 className="text-lg font-bold text-gray-800">Edit Profil Karyawan</h3>
                        <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                            <FontAwesomeIcon icon={faTimes} size="lg" />
                        </button>
                    </div>

                    {/* Modal Body (Form) */}
                    <form onSubmit={handleSaveChanges} className="p-6 space-y-6">
                        
                        {/* Foto Upload Section */}
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 rounded-full bg-gray-200 overflow-hidden border border-gray-300 flex-shrink-0">
                                {previewImage ? (
                                    <img src={previewImage} alt="Preview" className="w-full h-full object-cover"/>
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-xl">{initials}</div>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Foto Profil</label>
                                <input 
                                    type="file" 
                                    accept="image/*"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                                <div className="flex gap-3">
                                    <button 
                                        type="button" 
                                        onClick={() => fileInputRef.current.click()}
                                        className="px-3 py-1.5 bg-white border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition shadow-sm"
                                    >
                                        Ganti Foto
                                    </button>
                                    {previewImage && (
                                        <button 
                                            type="button" 
                                            onClick={() => { setPreviewImage(null); setFormData({...formData, fotoFile: null}); }}
                                            className="text-sm text-red-500 hover:underline"
                                        >
                                            Hapus
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <hr className="border-gray-100"/>
                        
                        {/* INFO STATIS NIK & DEPT DI MODE EDIT (READONLY) */}
                        <div className="grid grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                             <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">NIK</label>
                                <p className="font-mono font-medium text-gray-700">{user.nik || '-'}</p>
                             </div>
                             <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Departemen</label>
                                <p className="font-medium text-gray-700">{user.department || '-'}</p>
                             </div>
                        </div>

                        {/* Input Fields Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Nama Lengkap</label>
                                <input 
                                    type="text" 
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Nomor HP</label>
                                <input 
                                    type="text" 
                                    value={formData.no_hp}
                                    onChange={(e) => setFormData({...formData, no_hp: e.target.value})}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-gray-700 mb-1">Alamat Lengkap</label>
                                <textarea 
                                    rows="3"
                                    value={formData.alamat}
                                    onChange={(e) => setFormData({...formData, alamat: e.target.value})}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                ></textarea>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                            <button 
                                type="button" 
                                onClick={() => setShowModal(false)}
                                className="px-5 py-2.5 rounded-lg text-gray-600 hover:bg-gray-100 font-medium transition"
                            >
                                Batal
                            </button>
                            <button 
                                type="submit" 
                                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-bold shadow-md shadow-blue-200 transition flex items-center gap-2"
                            >
                                <FontAwesomeIcon icon={faSave} /> Simpan Perubahan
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

export default Profile;