import axios from "axios";

// Buat instance axios
const api = axios.create({
  baseURL: "http://localhost:3000/api", // Pastikan port backend benar
  headers: {
    "Content-Type": "application/json",
  },
});

// INTERCEPTOR REQUEST: Pasang Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      // Pastikan formatnya selalu "Bearer <token>"
      // Kita cek dulu biar gak double Bearer
      if (token.startsWith("Bearer ")) {
          config.headers.Authorization = token;
      } else {
          config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// INTERCEPTOR RESPONSE: Handle Error
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Tampilkan pesan error detail dari backend di console
      console.error("⛔ AUTH ERROR DARI BACKEND:", error.response.data);
      
      // SAYA MATIKAN DULU REDIRECT AGAR ANDA BISA LIHAT ERRORNYA
      // localStorage.removeItem("token");
      // window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;