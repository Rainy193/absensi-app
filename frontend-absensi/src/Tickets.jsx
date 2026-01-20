import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import api from "./api/axiosInstance";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faTicketAlt, faPlus, faCheckCircle, 
  faClock, faPlane, faTimes, faFilter, faTimesCircle, faPaperPlane, 
  faMapMarkerAlt, faCalendarAlt, faMoneyBillWave, faCar, faProjectDiagram
} from "@fortawesome/free-solid-svg-icons";

const Tickets = () => {
  const [activeTab, setActiveTab] = useState("my_tickets");
  const [tickets, setTickets] = useState([]);
  const [projects, setProjects] = useState([]); // State Project List
  const [loading, setLoading] = useState(true);

  // Filter & Modals
  const [filterStatus, setFilterStatus] = useState("ALL"); 
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProcessModal, setShowProcessModal] = useState(false);
  
  const [selectedTicket, setSelectedTicket] = useState(null);

  // --- FORM DATA KHUSUS PERJALANAN DINAS ---
  const [tripData, setTripData] = useState({
    destination: "",
    startDate: "",
    endDate: "",
    transport: "Pesawat", 
    budget: "",
    reason: "",
    urgency: "MEDIUM",
    projectId: "" // Field Baru: Project ID
  });

  const [adminResponse, setAdminResponse] = useState("");

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const permissions = user.access_rights || [];
  const isAdmin = user.role === 'Super Admin' || user.role === 'SuperAdmin';
  const hasPerm = (perm) => isAdmin || permissions.includes(perm);

  useEffect(() => {
    fetchData();
    fetchProjects(); // Load Project saat pertama kali buka
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let endpoint = "/tickets/my-tickets";
      if (activeTab === "incoming" && hasPerm("view_all_tickets")) {
        endpoint = "/tickets/all";
      }
      const res = await api.get(endpoint);
      setTickets(res.data);
    } catch (error) {
      console.error("Gagal load data tiket", error);
    } finally {
      setLoading(false);
    }
  };

  // Ambil Data Project untuk Dropdown
  const fetchProjects = async () => {
      try {
          const res = await api.get("/projects?status=ACTIVE");
          setProjects(res.data);
      } catch (error) {
          console.error("Gagal load project", error);
      }
  };

  // --- LOGIC FILTER ---
  const filteredTickets = tickets.filter(t => {
      // Kita asumsikan halaman ini khusus Request Perjalanan Dinas dulu sesuai kode Anda sebelumnya
      // Jika ingin menampilkan semua tiket, hapus filter 'REQUEST' ini.
      // const isRequest = t.type === 'REQUEST'; 
      // Untuk fleksibilitas, kita tampilkan semua tiket di sini:
      const isMatchStatus = filterStatus === "ALL" ? true :
                            filterStatus === "OPEN" ? (t.status === "OPEN" || t.status === "IN_PROGRESS") :
                            (t.status === "RESOLVED" || t.status === "REJECTED");
      return isMatchStatus;
  });

  // --- SUBMIT FORM PERJALANAN DINAS ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validasi Project Wajib Dipilih
    if (!tripData.projectId) {
        return Swal.fire("Error", "Harap pilih Kode Pembebanan (Project)!", "warning");
    }

    try {
      const formattedDescription = `
**Detail Perjalanan:**
📅 Tanggal: ${tripData.startDate} s/d ${tripData.endDate}
✈️ Transportasi: ${tripData.transport}
💰 Estimasi Biaya: Rp ${Number(tripData.budget).toLocaleString('id-ID')}

**Keperluan:**
${tripData.reason}
      `;

      const payload = { 
          type: "REQUEST", 
          category: "Perjalanan Dinas", 
          priority: tripData.urgency,
          subject: `Dinas ke ${tripData.destination}`, 
          description: formattedDescription.trim(),
          project_id: tripData.projectId // Kirim Project ID ke Backend
      };

      await api.post("/tickets", payload);
      Swal.fire("Terkirim", "Pengajuan Dinas berhasil dikirim!", "success");
      
      setShowCreateModal(false);
      setTripData({
        destination: "", startDate: "", endDate: "", transport: "Pesawat", budget: "", reason: "", urgency: "MEDIUM", projectId: ""
      });
      fetchData();
    } catch (error) {
      Swal.fire("Gagal", "Gagal membuat pengajuan", "error");
    }
  };

  // --- PROCESS TICKET ---
  const openProcessModal = (ticket) => {
      setSelectedTicket(ticket);
      setAdminResponse(ticket.admin_response || "");
      setShowProcessModal(true);
  };

  const handleProcess = async (targetStatus) => {
      try {
          await api.put(`/tickets/${selectedTicket.id}`, {
              status: targetStatus,
              admin_response: adminResponse
          });
          Swal.fire("Berhasil", "Status diperbarui", "success");
          setShowProcessModal(false);
          fetchData();
      } catch (error) {
          Swal.fire("Gagal", "Gagal update tiket", "error");
      }
  };

  const getStatusColor = (s) => {
      if(s === 'OPEN') return 'bg-blue-50 text-blue-600 border-blue-200';
      if(s === 'IN_PROGRESS') return 'bg-yellow-50 text-yellow-600 border-yellow-200';
      if(s === 'RESOLVED') return 'bg-green-50 text-green-600 border-green-200';
      if(s === 'REJECTED') return 'bg-red-50 text-red-600 border-red-200';
      return 'bg-gray-50 text-gray-600';
  };

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-blue-200">
                <FontAwesomeIcon icon={faTicketAlt} />
              </div>
              Helpdesk & SPPD
            </h1>
            <p className="text-gray-500 mt-2 ml-16">Kelola tiket support dan pengajuan dinas.</p>
          </div>
          
          <button onClick={() => setShowCreateModal(true)} className="bg-gray-900 text-white px-5 py-3 rounded-xl font-bold hover:bg-black transition shadow-lg flex items-center gap-2">
            <FontAwesomeIcon icon={faPaperPlane} /> Buat Tiket / SPPD
          </button>
        </div>

        {/* TABS & FILTER */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-2 rounded-xl shadow-sm border border-gray-100 mb-6">
            <div className="flex space-x-1 w-full md:w-auto">
                <button onClick={() => setActiveTab("my_tickets")} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === "my_tickets" ? "bg-blue-50 text-blue-600" : "text-gray-500 hover:text-gray-700"}`}>
                    Tiket Saya
                </button>
                {hasPerm("view_all_tickets") && (
                    <button onClick={() => setActiveTab("incoming")} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === "incoming" ? "bg-blue-50 text-blue-600" : "text-gray-500 hover:text-gray-700"}`}>
                        Tiket Masuk {activeTab === "incoming" && <span className="ml-2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{tickets.filter(t => t.status === 'OPEN').length}</span>}
                    </button>
                )}
            </div>
            
            <div className="flex items-center gap-2 mt-2 md:mt-0 px-2">
               <FontAwesomeIcon icon={faFilter} className="text-gray-400 text-sm"/>
               <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="bg-gray-50 border-none text-sm font-bold text-gray-600 outline-none cursor-pointer hover:text-gray-900">
                    <option value="ALL">Semua Status</option>
                    <option value="OPEN">Baru / Proses</option>
                    <option value="RESOLVED">Selesai / Ditolak</option>
                </select>
            </div>
        </div>

        {/* LIST TICKET */}
        {loading ? <div className="text-center py-10 text-gray-400">Memuat data...</div> : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredTickets.length === 0 && (
                    <div className="col-span-full text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400">
                        Belum ada tiket ditemukan.
                    </div>
                )}

                {filteredTickets.map((ticket) => (
                    <div key={ticket.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition group relative overflow-hidden">
                        <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${ticket.status === 'RESOLVED' ? 'bg-green-500' : ticket.status === 'OPEN' ? 'bg-blue-500' : ticket.status === 'REJECTED' ? 'bg-red-400' : 'bg-yellow-400'}`}></div>
                        
                        <div className="pl-4">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase bg-gray-100 text-gray-600 border border-gray-200">
                                        {ticket.category}
                                    </span>
                                    {ticket.project_code && (
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase bg-indigo-50 text-indigo-600 border border-indigo-100 font-mono">
                                            {ticket.project_code}
                                        </span>
                                    )}
                                </div>
                                <span className={`text-[10px] font-bold px-2 py-1 rounded-full border uppercase flex items-center gap-1 ${getStatusColor(ticket.status)}`}>
                                    {ticket.status.replace('_', ' ')}
                                </span>
                            </div>

                            <h3 className="font-bold text-lg text-gray-800 mb-1">{ticket.subject || ticket.title}</h3>
                            
                            {activeTab === 'incoming' && ticket.full_name && (
                                <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                                    Oleh: <span className="font-bold text-gray-700">{ticket.full_name}</span> ({ticket.department})
                                </p>
                            )}

                            {/* Nama Project (Jika Ada) */}
                            {ticket.project_name && (
                                <p className="text-xs text-indigo-500 mb-3 flex items-center gap-1 font-medium">
                                    <FontAwesomeIcon icon={faProjectDiagram} /> Project: {ticket.project_name}
                                </p>
                            )}

                            <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100 mb-3 whitespace-pre-wrap font-mono text-xs max-h-32 overflow-y-auto custom-scrollbar">
                                {ticket.description}
                            </div>

                            <div className="flex justify-between items-center mt-4 text-xs text-gray-400">
                                <span>{new Date(ticket.created_at).toLocaleDateString('id-ID')}</span>
                                {activeTab === 'incoming' && hasPerm('solve_ticket') && (
                                    <button onClick={() => openProcessModal(ticket)} className="bg-gray-900 text-white px-4 py-1.5 rounded-lg font-bold hover:bg-black transition">
                                        Proses
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* --- MODAL FORM PENGAJUAN (DENGAN PROJECT) --- */}
        {showCreateModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 flex items-center gap-2">
                        <FontAwesomeIcon icon={faPlane} className="text-blue-600"/>
                        Form Pengajuan (SPPD / Tiket)
                    </h3>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        
                        {/* PROJECT SELECTION (WAJIB) */}
                        <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                            <label className="text-xs font-bold text-indigo-600 uppercase mb-1 block">
                                <FontAwesomeIcon icon={faProjectDiagram} className="mr-1"/> Kode Pembebanan (Project)
                            </label>
                            <select 
                                required 
                                className="w-full p-2.5 border border-indigo-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-gray-700 bg-white"
                                value={tripData.projectId} 
                                onChange={e => setTripData({...tripData, projectId: e.target.value})}
                            >
                                <option value="">-- Pilih Project --</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.project_code} - {p.project_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Kota Tujuan / Judul</label>
                            <input type="text" required placeholder="Contoh: Surabaya" className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold" 
                                value={tripData.destination} onChange={e => setTripData({...tripData, destination: e.target.value})} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Tgl Berangkat</label>
                                <input type="date" required className="w-full p-2.5 border rounded-lg bg-gray-50"
                                    value={tripData.startDate} onChange={e => setTripData({...tripData, startDate: e.target.value})} />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Tgl Kembali</label>
                                <input type="date" required className="w-full p-2.5 border rounded-lg bg-gray-50"
                                    value={tripData.endDate} onChange={e => setTripData({...tripData, endDate: e.target.value})} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Transportasi</label>
                                <select className="w-full p-2.5 border rounded-lg bg-gray-50"
                                    value={tripData.transport} onChange={e => setTripData({...tripData, transport: e.target.value})}>
                                    <option value="Pesawat">Pesawat</option>
                                    <option value="Kereta Api">Kereta Api</option>
                                    <option value="Mobil Kantor">Mobil Kantor</option>
                                    <option value="Travel">Travel</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Estimasi Biaya</label>
                                <input type="number" placeholder="0" className="w-full p-2.5 border rounded-lg bg-gray-50"
                                    value={tripData.budget} onChange={e => setTripData({...tripData, budget: e.target.value})} />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Keperluan</label>
                            <textarea required placeholder="Jelaskan agenda..." className="w-full p-2.5 border rounded-lg h-20 resize-none outline-none focus:ring-2 focus:ring-blue-500" 
                                value={tripData.reason} onChange={e => setTripData({...tripData, reason: e.target.value})} ></textarea>
                        </div>

                        <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                            <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-gray-500 font-bold hover:bg-gray-100 rounded-lg">Batal</button>
                            <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-lg">Kirim Pengajuan</button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* --- MODAL PROSES (SAMA SEPERTI SEBELUMNYA) --- */}
        {showProcessModal && selectedTicket && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
                    <h3 className="text-lg font-bold mb-4 text-gray-800">Proses Tiket</h3>
                    {/* ... (Konten modal proses sama seperti kode sebelumnya) ... */}
                    <div className="mb-4">
                        <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Catatan Admin</label>
                        <textarea className="w-full p-3 border border-gray-300 rounded-xl h-28 resize-none outline-none focus:ring-2 focus:ring-blue-500 text-sm" 
                            placeholder="Tulis tanggapan..." value={adminResponse} onChange={e => setAdminResponse(e.target.value)}></textarea>
                    </div>
                    <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                        <button onClick={() => setShowProcessModal(false)} className="px-4 py-2 text-gray-500 font-bold hover:bg-gray-100 rounded-lg text-sm">Batal</button>
                        <button onClick={() => handleProcess('RESOLVED')} className="px-4 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 shadow-lg text-sm">Selesai / Approve</button>
                    </div>
                </div>
            </div>
        )}

      </main>
    </div>
  );
};

export default Tickets;