import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar"; 
import api from "../../api/axiosInstance";
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
    faBullhorn, faTrash, faPlus, faCalendarAlt, 
    faClock, faMapMarkerAlt, faVideo, faBuilding, faUsers, faTimes 
} from "@fortawesome/free-solid-svg-icons";

const ManageEvents = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // State Modal Peserta
    const [showModal, setShowModal] = useState(false);
    const [selectedEventTitle, setSelectedEventTitle] = useState("");
    const [participants, setParticipants] = useState([]);
    const [loadingParticipants, setLoadingParticipants] = useState(false);

    const [formData, setFormData] = useState({
        title: "", date: "", time: "", location: ""
    });

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const res = await api.get("/events");
            setEvents(res.data);
        } catch (error) {
            console.error("Gagal load events", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/events", formData);
            Swal.fire({ icon: 'success', title: 'Berhasil', text: 'Pengumuman diterbitkan!', timer: 1500, showConfirmButton: false });
            setFormData({ title: "", date: "", time: "", location: "" }); 
            fetchEvents(); 
        } catch (error) {
            Swal.fire("Gagal", "Terjadi kesalahan saat menyimpan.", "error");
        }
    };

    const handleDelete = async (id) => {
        Swal.fire({
            title: 'Hapus Kegiatan?', text: "Data kehadiran peserta juga akan dihapus.", icon: 'warning', showCancelButton: true, confirmButtonColor: '#ef4444'
        }).then(async (result) => {
            if (result.isConfirmed) {
                await api.delete(`/events/${id}`);
                fetchEvents();
                Swal.fire('Terhapus!', '', 'success');
            }
        });
    };

    // --- FUNGSI BUKA MODAL PESERTA ---
    const openParticipantsModal = async (eventId, eventTitle) => {
        setSelectedEventTitle(eventTitle);
        setShowModal(true);
        setLoadingParticipants(true);
        setParticipants([]); 

        try {
            const res = await api.get(`/events/${eventId}/participants`);
            setParticipants(res.data);
        } catch (error) {
            console.error("Gagal load peserta");
        } finally {
            setLoadingParticipants(false);
        }
    };

    return (
        <div className="flex bg-gray-50 min-h-screen font-sans text-gray-800">
            <Sidebar />

            <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0 relative">
                
                {/* --- HEADER SECTION --- */}
                <div className="mb-8 flex flex-col md:flex-row justify-between items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Kelola Pengumuman</h1>
                        <p className="text-gray-500 mt-1">Atur jadwal meeting, townhall, atau informasi perusahaan.</p>
                    </div>
                    
                    {/* Stat Card Kecil */}
                    <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition hover:shadow-md">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-lg shadow-lg shadow-indigo-200">
                            <FontAwesomeIcon icon={faBullhorn} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kegiatan Aktif</p>
                            <p className="text-2xl font-black text-gray-800">{events.length}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* --- FORM CREATE (KIRI - STICKY) --- */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 sticky top-24">
                            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                                    <FontAwesomeIcon icon={faPlus} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800 text-lg">Buat Baru</h3>
                                    <p className="text-xs text-gray-400">Isi detail kegiatan</p>
                                </div>
                            </div>
                            
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block ml-1">Judul Kegiatan</label>
                                    <input type="text" required className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 ring-blue-500/20 focus:border-blue-500 outline-none transition duration-200 font-medium" 
                                        placeholder="Misal: Townhall Q4 2025"
                                        value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block ml-1">Tanggal</label>
                                        <input type="date" required className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 ring-blue-500/20 focus:border-blue-500 outline-none transition duration-200 font-medium text-sm" 
                                            value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block ml-1">Jam</label>
                                        <input type="time" required className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 ring-blue-500/20 focus:border-blue-500 outline-none transition duration-200 font-medium text-sm" 
                                            value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block ml-1">Lokasi / Link</label>
                                    <div className="relative">
                                        <input type="text" required className="w-full p-3.5 pl-11 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 ring-blue-500/20 focus:border-blue-500 outline-none transition duration-200 font-medium" 
                                            placeholder="Zoom / Ruang Meeting"
                                            value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                                        />
                                        <FontAwesomeIcon icon={faMapMarkerAlt} className="absolute left-4 top-4 text-gray-400"/>
                                    </div>
                                </div>
                                <button type="submit" className="w-full py-4 bg-gray-900 hover:bg-black text-white font-bold rounded-xl shadow-lg transition transform active:scale-95 flex justify-center items-center gap-2">
                                    <FontAwesomeIcon icon={faBullhorn} /> Simpan & Terbitkan
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* --- LIST EVENTS (KANAN - DESIGN PREMIUM) --- */}
                    <div className="lg:col-span-2 space-y-5">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                                <FontAwesomeIcon icon={faBullhorn} className="text-4xl mb-4 opacity-20 animate-bounce"/>
                                <p>Memuat daftar kegiatan...</p>
                            </div>
                        ) : events.length === 0 ? (
                            <div className="bg-white p-16 rounded-3xl border-2 border-dashed border-gray-200 text-center flex flex-col items-center justify-center h-full min-h-[400px]">
                                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6 text-blue-300 text-4xl shadow-inner">
                                    <FontAwesomeIcon icon={faCalendarAlt} />
                                </div>
                                <h3 className="text-gray-800 font-bold text-2xl mb-2">Tidak ada kegiatan aktif</h3>
                                <p className="text-gray-400 text-base max-w-xs mx-auto">Jadwal kegiatan atau pengumuman yang Anda buat akan muncul di sini dengan tampilan detail.</p>
                            </div>
                        ) : (
                            events.map((ev) => (
                                <div key={ev.id} className="group bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-stretch gap-6 hover:shadow-2xl hover:shadow-blue-100/50 hover:border-blue-100 transition-all duration-300 relative overflow-hidden transform hover:-translate-y-1">
                                    
                                    {/* Kolom Tanggal (Visual Kalender Premium) */}
                                    <div className="flex-shrink-0 w-full sm:w-28 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-1.5 flex flex-col items-center justify-center text-white shadow-lg shadow-blue-200">
                                        <div className="w-full h-full border border-white/20 rounded-xl flex flex-col items-center justify-center py-3 bg-white/10 backdrop-blur-sm">
                                            <span className="text-[10px] font-bold uppercase tracking-widest opacity-90 mb-1">
                                                {new Date(ev.date).toLocaleString('id-ID', { month: 'short' })}
                                            </span>
                                            <span className="text-4xl font-black leading-none mb-1 drop-shadow-md">
                                                {new Date(ev.date).getDate()}
                                            </span>
                                            <span className="text-[10px] font-medium opacity-80">
                                                {new Date(ev.date).toLocaleString('id-ID', { year: 'numeric' })}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Kolom Info */}
                                    <div className="flex-1 py-1 flex flex-col justify-center">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="flex items-center gap-1.5 bg-gray-100 text-gray-600 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                                                <FontAwesomeIcon icon={faClock} className="text-gray-400"/> {ev.time} WIB
                                            </span>
                                            {new Date(ev.date).toDateString() === new Date().toDateString() && (
                                                <span className="flex items-center gap-1.5 bg-red-50 text-red-600 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide animate-pulse border border-red-100">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Hari Ini
                                                </span>
                                            )}
                                        </div>
                                        
                                        <h4 className="text-xl font-bold text-gray-800 mb-2 truncate group-hover:text-blue-700 transition">{ev.title}</h4>
                                        
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
                                                <FontAwesomeIcon icon={ev.location.toLowerCase().includes('zoom') ? faVideo : faBuilding} size="xs"/>
                                            </div>
                                            <span className="truncate font-medium">{ev.location}</span>
                                        </div>
                                    </div>

                                    {/* Action Buttons Group */}
                                    <div className="flex items-center gap-3 sm:flex-col sm:justify-center border-t sm:border-t-0 sm:border-l border-gray-100 pt-4 sm:pt-0 sm:pl-6 mt-2 sm:mt-0">
                                        {/* Tombol Lihat Peserta */}
                                        <button 
                                            onClick={() => openParticipantsModal(ev.id, ev.title)}
                                            className="px-4 py-2.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 w-full group/btn"
                                            title="Lihat Siapa yang Hadir"
                                        >
                                            <FontAwesomeIcon icon={faUsers} />
                                            <span className="hidden sm:inline">Peserta</span>
                                        </button>

                                        {/* Tombol Hapus */}
                                        <button 
                                            onClick={() => handleDelete(ev.id)}
                                            className="px-4 py-2.5 bg-white border border-gray-200 text-gray-400 hover:bg-red-50 hover:text-red-600 hover:border-red-100 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 w-full"
                                            title="Hapus Event"
                                        >
                                            <FontAwesomeIcon icon={faTrash} />
                                            <span className="hidden sm:inline">Hapus</span>
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* --- MODAL PESERTA (CUSTOM MODAL) --- */}
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
                        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-scaleIn transform transition-all">
                            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <div>
                                    <h3 className="font-bold text-gray-800 text-lg">Daftar Hadir</h3>
                                    <p className="text-xs text-gray-500 truncate max-w-[200px] mt-0.5">{selectedEventTitle}</p>
                                </div>
                                <button onClick={() => setShowModal(false)} className="w-9 h-9 rounded-full bg-white hover:bg-red-50 hover:text-red-500 border border-gray-200 flex items-center justify-center transition shadow-sm">
                                    <FontAwesomeIcon icon={faTimes}/>
                                </button>
                            </div>
                            
                            <div className="max-h-[400px] overflow-y-auto p-2 custom-scrollbar">
                                {loadingParticipants ? (
                                    <div className="text-center py-12 text-gray-400 flex flex-col items-center">
                                        <FontAwesomeIcon icon={faBullhorn} className="animate-spin mb-2 text-2xl opacity-20"/>
                                        <span className="text-sm">Memuat data...</span>
                                    </div>
                                ) : participants.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                                            <FontAwesomeIcon icon={faUsers} size="lg"/>
                                        </div>
                                        <p className="text-gray-800 font-bold">Belum ada peserta</p>
                                        <p className="text-gray-400 text-xs mt-1">Karyawan belum melakukan check-in.</p>
                                    </div>
                                ) : (
                                    <ul className="space-y-1 p-2">
                                        {participants.map((p, idx) => (
                                            <li key={idx} className="p-3 hover:bg-blue-50 rounded-2xl flex items-center justify-between transition group">
                                                <div className="flex items-center gap-3">
                                                    <img src={p.foto_url ? `http://localhost:3000${p.foto_url}` : `https://ui-avatars.com/api/?name=${p.full_name}&background=random`} 
                                                         className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm group-hover:border-blue-200 transition"/>
                                                    <div>
                                                        <p className="text-sm font-bold text-gray-800">{p.full_name}</p>
                                                        <p className="text-[10px] text-gray-500 uppercase tracking-wide">Karyawan</p>
                                                    </div>
                                                </div>
                                                <span className="text-xs font-bold bg-green-100 text-green-700 px-3 py-1.5 rounded-lg border border-green-200">
                                                    {p.join_time}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div className="p-4 bg-gray-50 border-t border-gray-100 text-center">
                                <p className="text-[10px] text-gray-400">Total: {participants.length} Peserta</p>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
};

export default ManageEvents;