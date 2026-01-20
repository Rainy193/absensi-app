import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api/axiosInstance"; // Pastikan path ini sesuai struktur folder Anda
import Swal from 'sweetalert2'; 
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEnvelope, 
  faLock, 
  faArrowRight, 
  faSpinner, 
  faEye, 
  faEyeSlash 
} from '@fortawesome/free-solid-svg-icons';

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  const navigate = useNavigate();

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Kirim Request Login ke Backend
      const response = await api.post("/auth/login", {
        email,
        password
      });

      console.log("Login Sukses:", response.data);

      // 2. Ambil Token & Data User dari Respon Backend
      const { token, user } = response.data;
      
      if (token) {
          // Simpan Token & User ke LocalStorage
          localStorage.setItem("token", token);
          
          if (user) {
            localStorage.setItem("user", JSON.stringify(user));
          }

          // 3. Tampilkan Notifikasi Sukses
          const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.addEventListener('mouseenter', Swal.stopTimer)
              toast.addEventListener('mouseleave', Swal.resumeTimer)
            }
          });
          
          Toast.fire({
            icon: 'success',
            title: `Selamat Datang, ${user.name || 'User'}!`
          });

          // 4. LOGIKA PENGALIHAN HALAMAN (REDIRECT) BERDASARKAN ROLE
          setTimeout(() => {
            if (user.role === 'HR') {
                // Jika Role adalah HR, arahkan ke Dashboard Admin
                navigate("/dashboard"); 
            } else {
                // Jika Staff/Manager biasa, arahkan ke Halaman Absensi
                navigate("/attendance"); 
            }
          }, 1000);

      } else {
          throw new Error("Token tidak diterima dari server");
      }
      
    } catch (error) {
      console.error("Login Error:", error);
      
      // Ambil pesan error dari backend (misal: "Password salah" atau "Akun dinonaktifkan")
      const errorMessage = error.response?.data?.message || "Terjadi kesalahan server.";

      Swal.fire({
        icon: 'error',
        title: 'Gagal Masuk',
        text: errorMessage,
        confirmButtonText: 'Coba Lagi',
        confirmButtonColor: '#2563eb',
        background: '#fff',
        borderRadius: '1rem',
        padding: '2rem'
      });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans">
      
      {/* BAGIAN KIRI: GAMBAR */}
      <div className="hidden lg:block relative w-1/2 bg-blue-900/70">
        <img
          className="absolute inset-0 h-full w-full object-cover mix-blend-overlay"
          src="/img/PTSI.png"
          alt="Office Background"
        />
        <div className="absolute inset-0 flex flex-col justify-center p-12 text-white z-10">
          <h1 className="text-5xl font-bold mb-6 leading-tight">Selamat Datang!</h1>
          <p className="text-xl text-white-100 mb-8">
            Kami senang melihat Anda lagi. Silakan masuk untuk mengakses dashboard produktivitas Anda hari ini.
          </p>
           <div className="mt-auto">
              <p className="text-sm opacity-70">Employee Super App</p>
           </div>
        </div>
      </div>

      {/* BAGIAN KANAN: FORM LOGIN */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-gray-50">
        <div className="w-full max-w-md space-y-8 bg-white p-10 rounded-2xl shadow-xl">
          
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
              SI <span className="text-blue-600">Presence</span>
            </h2>
            <p className="text-sm text-gray-500">
              Silahkan masukan kredensial anda untuk melanjutkan.
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            
            <div className="space-y-5">
              {/* Input Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FontAwesomeIcon icon={faEnvelope} className="text-gray-400" />
                  </div>
                  <input
                    type="email"
                    required
                    className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-lg text-gray-900 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-colors"
                    placeholder="nama@ptsi.co.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Input Password */}
              <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FontAwesomeIcon icon={faLock} className="text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="block w-full pl-11 pr-12 py-3 border border-gray-200 rounded-lg text-gray-900 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-colors"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-blue-600 cursor-pointer outline-none"
                  >
                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 cursor-pointer">
                  Ingat saya
                </label>
              </div>
              <div className="text-sm">
                <a href="#" className="font-semibold text-blue-600 hover:text-blue-500">
                  Lupa password?
                </a>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-lg text-white transition duration-300 ease-in-out transform hover:-translate-y-0.5
                ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg'}`}
            >
              {loading ? (
                <span className="flex items-center">
                  <FontAwesomeIcon icon={faSpinner} spin className="mr-3 h-5 w-5" />
                  Memproses...
                </span>
              ) : (
                <span className="flex items-center">
                  MASUK SEKARANG
                  <FontAwesomeIcon icon={faArrowRight} className="ml-3 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </form>
          
          <p className="mt-6 text-center text-sm text-gray-500">
            &copy; 2025 PT Surveyor Indonesia Balikpapan Branch. <br /> All rights reserved.
          </p>
        </div>
      </div>
      
    </div>
  );
}

export default Login;