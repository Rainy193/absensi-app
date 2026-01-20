import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import api from "./api/axiosInstance";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faBox, faCar, faPlus, faCheckCircle, faTimesCircle, 
  faClock, faUndo, faFilter, faCalendarAlt, faEdit, 
  faLaptop, faHardHat, faTools, faArchive, faBan, faInfoCircle, faTag, faTruck
} from "@fortawesome/free-solid-svg-icons";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from 'date-fns';
import id from 'date-fns/locale/id';

const Assets = () => {
  const [activeTab, setActiveTab] = useState("list"); 
  
  const [assets, setAssets] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter State
  const [filterCategory, setFilterCategory] = useState("ALL");

  // Modal States
  const [showAssetModal, setShowAssetModal] = useState(false); 
  const [isEditing, setIsEditing] = useState(false); 
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);

  // Form Data
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  
  // State Form Aset
  const [formData, setFormData] = useState({
    name: "", type: "BARANG", category: "UMUM", plate_number: "", 
    color: "", brand: "", serial_number: "", is_borrowable: true
  });
  
  // State Form Request
  const [requestData, setRequestData] = useState({
    request_date: new Date(), request_time: null, reason: ""
  });
  const [adminNote, setAdminNote] = useState("");

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const permissions = user.access_rights || [];
  const isAdmin = user.role === 'Super Admin' || user.role === 'SuperAdmin';

  const hasPerm = (perm) => isAdmin || permissions.includes(perm);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "list" && hasPerm("view_assets")) {
        const res = await api.get("/assets");
        setAssets(res.data);
      }
      if (activeTab === "my_requests" && hasPerm("create_asset_request")) {
        const res = await api.get("/assets/my-requests");
        setMyRequests(res.data);
      }
      if (activeTab === "approvals" && hasPerm("approve_asset_request")) {
        const res = await api.get("/assets/requests/all");
        setAllRequests(res.data);
      }
    } catch (error) {
      console.error("Error fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  // --- PERBAIKAN FILTER KATEGORI ---
  const getFilteredData = (dataList) => {
    return dataList.filter(item => {
      if (filterCategory !== "ALL") {
        // Pastikan membandingkan dengan item.category (bukan item.type)
        return item.category === filterCategory;
      }
      return true;
    });
  };

  // --- HANDLERS ADMIN (TAMBAH & EDIT ASET) ---
  const openAddModal = () => {
      setIsEditing(false);
      setFormData({ 
          name: "", type: "BARANG", category: "UMUM", plate_number: "", 
          color: "", brand: "", serial_number: "", is_borrowable: true 
      });
      setShowAssetModal(true);
  };

  const openEditModal = (asset) => {
      setIsEditing(true);
      setSelectedAsset(asset);
      setFormData({
          name: asset.name,
          type: asset.type,
          category: asset.category || "UMUM", 
          plate_number: asset.plate_number || "",
          color: asset.color || "",
          brand: asset.brand || "",
          serial_number: asset.serial_number || "",
          is_borrowable: asset.is_borrowable
      });
      setShowAssetModal(true);
  };

  const handleSaveAsset = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
          await api.put(`/assets/${selectedAsset.id}`, formData);
          Swal.fire("Sukses", "Data aset berhasil diperbarui", "success");
      } else {
          await api.post("/assets", formData);
          Swal.fire("Sukses", "Aset berhasil ditambahkan", "success");
      }
      setShowAssetModal(false);
      fetchData();
    } catch (error) {
      Swal.fire("Gagal", "Gagal menyimpan aset", "error");
    }
  };

  const handleDeleteAsset = (id) => {
    Swal.fire({
      title: "Hapus Aset?", icon: "warning", showCancelButton: true, confirmButtonText: "Ya, Hapus"
    }).then(async (result) => {
      if (result.isConfirmed) {
        await api.delete(`/assets/${id}`);
        fetchData();
      }
    });
  };

  // --- HANDLERS USER (PINJAM) ---
  const handleRequestClick = (asset) => {
    setSelectedAsset(asset);
    setRequestData({ request_date: new Date(), request_time: null, reason: "" });
    setShowRequestModal(true);
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    if(!requestData.request_date) {
        Swal.fire("Error", "Tanggal peminjaman wajib diisi", "error");
        return;
    }
    try {
      const payload = {
        ...requestData,
        asset_id: selectedAsset.id,
        request_date: format(requestData.request_date, 'yyyy-MM-dd'),
        request_time: requestData.request_time ? format(requestData.request_time, 'HH:mm') : null
      };

      await api.post("/assets/request", payload);
      Swal.fire("Terkirim", "Permintaan peminjaman dikirim", "success");
      setShowRequestModal(false);
    } catch (error) {
      Swal.fire("Gagal", error.response?.data?.message || "Gagal mengirim request", "error");
    }
  };

  // --- HANDLERS ADMIN (APPROVE) ---
  const handleApprovalClick = (req) => {
    setSelectedRequest(req);
    setAdminNote("");
    setShowApprovalModal(true);
  };

  const submitStatus = async (status) => {
    try {
      await api.put(`/assets/requests/${selectedRequest.id}`, { status, admin_note: adminNote });
      Swal.fire("Sukses", `Status diubah menjadi ${status}`, "success");
      setShowApprovalModal(false);
      fetchData();
    } catch (error) {
      Swal.fire("Gagal", "Gagal update status", "error");
    }
  };

  // --- HELPER ICON KATEGORI ---
  const getCategoryIcon = (category) => {
      switch(category) {
          case 'IT': return faLaptop;
          case 'OPERATION': return faTools;
          case 'HSE': return faHardHat;
          case 'KENDARAAN': return faCar;
          default: return faBox;
      }
  };

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800">
      <Sidebar />
      <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg">
                <FontAwesomeIcon icon={faBox} />
              </div>
              Manajemen Aset
            </h1>
            <p className="text-gray-500 mt-2 ml-16">Inventaris kantor & peminjaman kendaraan/barang.</p>
          </div>
          
          {hasPerm("manage_assets") && (
            <button onClick={openAddModal} className="bg-gray-900 text-white px-5 py-3 rounded-xl font-bold hover:bg-black transition shadow-lg flex items-center gap-2">
              <FontAwesomeIcon icon={faPlus} /> Tambah Aset
            </button>
          )}
        </div>

        {/* TABS NAVIGATION */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl shadow-sm border border-gray-100 w-fit mb-6">
          <button onClick={() => {setActiveTab("list"); setFilterCategory("ALL")}} className={`px-4 md:px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === "list" ? "bg-indigo-50 text-indigo-600" : "text-gray-500 hover:text-gray-700"}`}>
            Daftar Aset
          </button>
          {hasPerm("create_asset_request") && (
            <button onClick={() => setActiveTab("my_requests")} className={`px-4 md:px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === "my_requests" ? "bg-indigo-50 text-indigo-600" : "text-gray-500 hover:text-gray-700"}`}>
              Peminjaman Saya
            </button>
          )}
          {hasPerm("approve_asset_request") && (
            <button onClick={() => setActiveTab("approvals")} className={`px-4 md:px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === "approvals" ? "bg-indigo-50 text-indigo-600" : "text-gray-500 hover:text-gray-700"}`}>
              Permintaan Masuk
            </button>
          )}
        </div>

        {/* --- FILTER BAR (KATEGORI) --- */}
        {activeTab === 'list' && (
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 items-center">
                <div className="flex items-center gap-2 text-gray-500 font-bold text-sm uppercase tracking-wider">
                    <FontAwesomeIcon icon={faFilter} /> Filter Kategori:
                </div>
                <div className="flex flex-wrap gap-2">
                    {['ALL', 'IT', 'OPERATION', 'HSE', 'KENDARAAN', 'UMUM'].map(cat => (
                        <button 
                            key={cat}
                            onClick={() => setFilterCategory(cat)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${filterCategory === cat ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                        >
                            {cat === 'ALL' ? 'Semua' : cat}
                        </button>
                    ))}
                </div>
            </div>
        )}

        {/* CONTENT */}
        {loading ? <div className="text-center py-10 text-gray-400">Memuat data aset...</div> : (
          <>
            {/* TAB 1: LIST ASET */}
            {activeTab === "list" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {getFilteredData(assets).length === 0 ? (
                    <div className="col-span-full text-center py-10 text-gray-400 border-2 border-dashed rounded-2xl">Tidak ada aset pada kategori ini.</div>
                ) : getFilteredData(assets).map((asset) => (
                  <div key={asset.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition relative group">
                    <div className="flex justify-between items-start mb-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-lg ${asset.category === 'KENDARAAN' ? 'bg-orange-500' : asset.category === 'IT' ? 'bg-blue-500' : asset.category === 'HSE' ? 'bg-green-500' : 'bg-gray-500'}`}>
                        <FontAwesomeIcon icon={getCategoryIcon(asset.category)} />
                      </div>
                      
                      <div className="flex flex-col items-end gap-1">
                          {!asset.is_borrowable ? (
                              <span className="text-[10px] font-bold px-2 py-1 rounded border uppercase bg-gray-100 text-gray-500 border-gray-200">
                                  <FontAwesomeIcon icon={faArchive} className="mr-1"/> Arsip
                              </span>
                          ) : (
                              <span className={`text-[10px] font-bold px-2 py-1 rounded border uppercase ${asset.status === 'AVAILABLE' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                                {asset.status === 'AVAILABLE' ? 'Tersedia' : 'Dipinjam'}
                              </span>
                          )}
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{asset.category}</span>
                      </div>
                    </div>
                    
                    <h3 className="font-bold text-lg text-gray-800 truncate">{asset.name}</h3>
                    <p className="text-xs text-gray-400 font-bold uppercase mb-4">{asset.brand || asset.serial_number || '-'}</p>
                    
                    <div className="text-sm text-gray-600 space-y-1 mb-6 bg-gray-50 p-3 rounded-lg">
                      {asset.type === 'KENDARAAN' ? (
                        <>
                          <p>Plat: <span className="font-bold">{asset.plate_number || '-'}</span></p>
                          <p>Warna: <span className="font-bold">{asset.color || '-'}</span></p>
                        </>
                      ) : (
                        <p>SN: <span className="font-bold">{asset.serial_number || '-'}</span></p>
                      )}
                    </div>

                    {asset.is_borrowable ? (
                        asset.status === 'AVAILABLE' && hasPerm('create_asset_request') ? (
                          <button onClick={() => handleRequestClick(asset)} className="w-full py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700 transition shadow-indigo-200 shadow-sm">
                            Ajukan Peminjaman
                          </button>
                        ) : (
                            <button disabled className="w-full py-2 bg-gray-100 text-gray-400 rounded-lg font-bold text-sm cursor-not-allowed border border-gray-200">
                                {asset.status === 'AVAILABLE' ? 'Tersedia' : 'Sedang Dipinjam'}
                            </button>
                        )
                    ) : (
                        <button disabled className="w-full py-2 bg-gray-100 text-gray-400 rounded-lg font-bold text-sm cursor-not-allowed border border-gray-200 flex items-center justify-center gap-2">
                            <FontAwesomeIcon icon={faBan}/> Tidak Untuk Dipinjam
                        </button>
                    )}

                    {/* TOMBOL EDIT DAN HAPUS */}
                    {hasPerm('manage_assets') && (
                      <div className="absolute top-4 right-1/2 translate-x-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition">
                          <button onClick={() => openEditModal(asset)} className="bg-yellow-100 text-yellow-600 w-8 h-8 rounded-full flex items-center justify-center hover:bg-yellow-200 shadow-sm" title="Edit">
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          <button onClick={() => handleDeleteAsset(asset.id)} className="bg-red-100 text-red-600 w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-200 shadow-sm" title="Hapus">
                            <FontAwesomeIcon icon={faTimesCircle} />
                          </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* TAB 2 & 3: TABEL REQUEST */}
            {(activeTab === "my_requests" || activeTab === "approvals") && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                 {(activeTab === "my_requests" ? myRequests : allRequests).length === 0 ? (
                      <div className="text-center py-10 text-gray-400">Belum ada data pengajuan.</div>
                  ) : (
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4">Aset</th>
                      {activeTab === "approvals" && <th className="px-6 py-4">Peminjam</th>}
                      <th className="px-6 py-4">Tgl Pinjam</th>
                      <th className="px-6 py-4 w-1/4">Alasan</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(activeTab === "my_requests" ? myRequests : allRequests).map((req) => (
                      <tr key={req.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-800">{req.asset_name}</p>
                          <p className="text-xs text-gray-500">{req.plate_number || req.type}</p>
                          <span className="text-[10px] bg-gray-100 px-2 rounded text-gray-500">{req.category}</span>
                        </td>
                        {activeTab === "approvals" && (
                          <td className="px-6 py-4">
                            <p className="font-bold text-gray-800">{req.full_name}</p>
                            <p className="text-xs text-gray-500">{req.employee_id || req.department}</p>
                          </td>
                        )}
                        <td className="px-6 py-4 text-sm">
                          {format(new Date(req.request_date), 'dd MMM yyyy', { locale: id })}
                          {req.request_time && <span className="ml-2 text-gray-500 text-xs">({req.request_time.slice(0,5)})</span>}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 italic truncate max-w-xs">"{req.reason}"</td>
                        <td className="px-6 py-4">
                           <span className={`px-3 py-1 rounded-full text-xs font-bold border
                             ${req.status === 'APPROVED' ? 'bg-green-100 text-green-700 border-green-200' : 
                               req.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 
                               req.status === 'RETURNED' ? 'bg-blue-100 text-blue-700 border-blue-200' : 
                               'bg-red-100 text-red-700 border-red-200'}`}>
                              {req.status === 'APPROVED' ? 'Dipinjam' : req.status}
                           </span>
                           {req.admin_note && <p className="text-[10px] text-red-500 mt-1 font-medium">Note: {req.admin_note}</p>}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {activeTab === "approvals" && req.status === 'PENDING' && (
                            <button onClick={() => handleApprovalClick(req)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-indigo-700 shadow-sm">
                              Proses
                            </button>
                          )}
                          {activeTab === "approvals" && req.status === 'APPROVED' && (
                            <button onClick={() => handleApprovalClick(req)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-700 flex items-center gap-1 mx-auto shadow-sm">
                              <FontAwesomeIcon icon={faUndo}/> Kembalikan
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                 )}
              </div>
            )}
          </>
        )}

        {/* --- MODAL TAMBAH / EDIT ASET (RAPID & GROUPING) --- */}
        {showAssetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-xl font-bold text-gray-800">
                      {isEditing ? "Edit Data Aset" : "Tambah Aset Baru"}
                  </h3>
                  <button onClick={() => setShowAssetModal(false)} className="text-gray-400 hover:text-red-500"><FontAwesomeIcon icon={faTimesCircle} size="lg"/></button>
              </div>
              
              <form onSubmit={handleSaveAsset} className="p-6 space-y-6">
                
                {/* SECTION 1: INFORMASI UTAMA */}
                <div>
                    <h4 className="text-xs font-bold text-indigo-500 uppercase mb-3 flex items-center gap-2">
                        <FontAwesomeIcon icon={faInfoCircle} /> Informasi Utama
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                           <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Nama Aset / Merk <span className="text-red-500">*</span></label>
                           <input type="text" required className="w-full p-2.5 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition" placeholder="Contoh: Laptop Dell Latitude" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Kategori <span className="text-red-500">*</span></label>
                          <select className="w-full p-2.5 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                            <option value="IT">Asset IT (Laptop, PC, Printer)</option>
                            <option value="OPERATION">Asset Operation (Alat Ukur, Testing)</option>
                            <option value="HSE">Asset HSE (APAR, Fasum)</option>
                            <option value="KENDARAAN">Asset Kendaraan</option>
                            <option value="UMUM">Umum / Lainnya</option>
                          </select>
                        </div>
                    </div>
                </div>

                <hr className="border-gray-100"/>

                {/* SECTION 2: DETAIL FISIK */}
                <div>
                    <h4 className="text-xs font-bold text-indigo-500 uppercase mb-3 flex items-center gap-2">
                        <FontAwesomeIcon icon={faTag} /> Detail Fisik
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Tipe Fisik</label>
                          <select className="w-full p-2.5 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                            <option value="BARANG">Barang / Inventaris</option>
                            <option value="KENDARAAN">Kendaraan</option>
                          </select>
                        </div>
                        <div>
                           <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Warna</label>
                           <input type="text" placeholder="Hitam" className="w-full p-2.5 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition" value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} />
                        </div>
                    </div>

                    {formData.type === 'KENDARAAN' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Plat Nomor <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <input type="text" placeholder="KT 1234 XX" className="w-full p-2.5 pl-10 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition" value={formData.plate_number} onChange={e => setFormData({...formData, plate_number: e.target.value})} />
                                    <FontAwesomeIcon icon={faCar} className="absolute left-3 top-3 text-gray-400"/>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div>
                           <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Serial Number (SN)</label>
                           <input type="text" placeholder="Contoh: SN-998877" className="w-full p-2.5 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition" value={formData.serial_number} onChange={e => setFormData({...formData, serial_number: e.target.value})} />
                        </div>
                    )}
                </div>

                <hr className="border-gray-100"/>

                {/* SECTION 3: STATUS & PEMINJAMAN */}
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-sm font-bold text-blue-800">Status Peminjaman</h4>
                            <p className="text-xs text-blue-600 mt-1">Apakah aset ini boleh dipinjamkan kepada karyawan?</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={formData.is_borrowable} onChange={e => setFormData({...formData, is_borrowable: e.target.checked})} className="sr-only peer"/>
                          <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                    </div>
                </div>
                
                <div className="flex justify-end gap-3 pt-2">
                   <button type="button" onClick={() => setShowAssetModal(false)} className="px-6 py-2.5 rounded-xl text-gray-500 font-bold text-sm hover:bg-gray-100 transition">Batal</button>
                   <button type="submit" className="bg-gray-900 text-white px-8 py-2.5 rounded-xl font-bold text-sm hover:bg-black transition shadow-lg">
                       {isEditing ? "Simpan Perubahan" : "Simpan Aset"}
                   </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* --- MODAL PINJAM & APPROVAL (TETAP SAMA SEPERTI SEBELUMNYA) --- */}
        {showRequestModal && selectedAsset && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
             <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
                <h3 className="text-lg font-bold mb-2 text-gray-800">Ajukan Peminjaman</h3>
                <p className="text-sm text-gray-500 mb-6">Aset: <b className="text-indigo-600">{selectedAsset.name}</b></p>
                <form onSubmit={submitRequest} className="space-y-4">
                    <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100 flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-600 font-bold">
                            {user.name?.charAt(0)}
                        </div>
                        <div>
                            <p className="text-xs text-indigo-400 font-bold uppercase">Peminjam</p>
                            <p className="font-bold text-indigo-900">{user.name || user.full_name}</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 relative z-50">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Tanggal Pinjam</label>
                            <div className="relative">
                                <DatePicker
                                    selected={requestData.request_date}
                                    onChange={(date) => setRequestData({...requestData, request_date: date})}
                                    dateFormat="dd MMMM yyyy"
                                    locale={id}
                                    minDate={new Date()} 
                                    className="w-full p-2.5 pl-10 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer font-medium text-sm"
                                    wrapperClassName="w-full"
                                />
                                <FontAwesomeIcon icon={faCalendarAlt} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Jam (Opsional)</label>
                             <div className="relative">
                                <DatePicker
                                    selected={requestData.request_time}
                                    onChange={(date) => setRequestData({...requestData, request_time: date})}
                                    showTimeSelect
                                    showTimeSelectOnly
                                    timeIntervals={15}
                                    timeCaption="Jam"
                                    dateFormat="HH:mm"
                                    locale={id}
                                    placeholderText="--:--"
                                    className="w-full p-2.5 pl-10 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer font-medium text-sm text-center"
                                     wrapperClassName="w-full"
                                />
                                <FontAwesomeIcon icon={faClock} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                             </div>
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Alasan Peminjaman</label>
                        <textarea required className="w-full p-2.5 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 h-24 text-sm resize-none" placeholder="Contoh: Untuk keperluan meeting dengan klien di luar kantor..." value={requestData.reason} onChange={e => setRequestData({...requestData, reason: e.target.value})}></textarea>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-4">
                        <button type="button" onClick={() => setShowRequestModal(false)} className="px-4 py-2 rounded-lg text-gray-500 font-bold text-sm hover:bg-gray-100 transition">Batal</button>
                        <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-green-700 transition shadow-sm flex items-center gap-2">
                            <FontAwesomeIcon icon={faCheckCircle}/> Kirim Pengajuan
                        </button>
                    </div>
                </form>
             </div>
           </div>
        )}

        {showApprovalModal && selectedRequest && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 border-b border-gray-100 pb-3">
                        {selectedRequest.status === 'APPROVED' ? 'Proses Pengembalian Aset' : 'Verifikasi Peminjaman'}
                    </h3>
                    <div className="mb-4 text-sm bg-gray-50 p-4 rounded-xl border border-gray-100">
                         <div className="grid grid-cols-3 gap-2 mb-2">
                            <p className="text-xs font-bold text-gray-400 uppercase">Peminjam</p>
                            <p className="col-span-2 font-bold text-gray-800">{selectedRequest.full_name}</p>
                            <p className="text-xs font-bold text-gray-400 uppercase">Aset</p>
                            <p className="col-span-2 font-bold text-gray-800">{selectedRequest.asset_name}</p>
                            <p className="text-xs font-bold text-gray-400 uppercase">Tanggal</p>
                            <p className="col-span-2 font-medium">{format(new Date(selectedRequest.request_date), 'dd MMMM yyyy', { locale: id })}</p>
                         </div>
                         <p className="text-xs font-bold text-gray-400 uppercase mb-1">Alasan</p>
                         <p className="italic text-gray-600 bg-white p-2 rounded border border-gray-100">"{selectedRequest.reason}"</p>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Catatan Admin / HR</label>
                        <textarea className="w-full p-2.5 border border-gray-200 bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-sm mb-4 resize-none h-20" placeholder="Optional..." value={adminNote} onChange={e => setAdminNote(e.target.value)}></textarea>
                    </div>
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                        <button onClick={() => setShowApprovalModal(false)} className="px-4 py-2 text-gray-500 font-bold text-sm hover:bg-gray-100 rounded-lg transition">Batal</button>
                        {selectedRequest.status === 'PENDING' ? (
                           <>
                             <button onClick={() => submitStatus('REJECTED')} className="px-4 py-2 bg-red-100 text-red-600 rounded-lg font-bold text-sm hover:bg-red-200 transition flex items-center gap-1">
                                <FontAwesomeIcon icon={faTimesCircle}/> Tolak
                             </button>
                             <button onClick={() => submitStatus('APPROVED')} className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold text-sm hover:bg-green-700 transition shadow-sm flex items-center gap-1">
                                <FontAwesomeIcon icon={faCheckCircle}/> Setujui
                             </button>
                           </>
                        ) : (
                           <button onClick={() => submitStatus('RETURNED')} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold text-sm hover:bg-blue-700 transition shadow-sm flex items-center gap-2">
                              <FontAwesomeIcon icon={faUndo}/> Konfirmasi Kembali
                           </button>
                        )}
                    </div>
                </div>
            </div>
        )}

      </main>
    </div>
  );
};

export default Assets;