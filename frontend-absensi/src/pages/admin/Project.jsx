import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axiosInstance";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faProjectDiagram, faPlus, faEdit, faTrash, faSearch } from "@fortawesome/free-solid-svg-icons";

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    
    // Form Data
    const [formData, setFormData] = useState({
        id: "",
        project_code: "",
        project_name: "",
        description: "",
        status: "ACTIVE"
    });

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const res = await api.get("/projects");
            setProjects(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await api.put(`/projects/${formData.id}`, formData);
            } else {
                await api.post("/projects", formData);
            }
            Swal.fire("Sukses", "Data Project berhasil disimpan", "success");
            setShowModal(false);
            fetchProjects();
        } catch (error) {
            Swal.fire("Gagal", error.response?.data?.message || "Terjadi kesalahan", "error");
        }
    };

    const handleDelete = (id) => {
        Swal.fire({
            title: "Hapus Project?",
            text: "Data tidak bisa dikembalikan!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Ya, Hapus",
            confirmButtonColor: "#d33"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await api.delete(`/projects/${id}`);
                    fetchProjects();
                    Swal.fire("Terhapus!", "", "success");
                } catch (error) {
                    Swal.fire("Gagal", "Gagal menghapus data", "error");
                }
            }
        });
    };

    const openEdit = (p) => {
        setIsEdit(true);
        setFormData(p);
        setShowModal(true);
    };

    const openAdd = () => {
        setIsEdit(false);
        setFormData({ id: "", project_code: "", project_name: "", description: "", status: "ACTIVE" });
        setShowModal(true);
    };

    // Filter Search
    const filteredProjects = projects.filter(p => 
        p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.project_code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex bg-[#F3F4F6] min-h-screen font-sans text-gray-800">
            <Sidebar />
            <main className="flex-1 md:ml-64 p-6 md:p-10">
                
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-3">
                            <FontAwesomeIcon icon={faProjectDiagram} className="text-indigo-600"/> Master Project
                        </h1>
                        <p className="text-gray-500 mt-1">Kelola data kode pembebanan project.</p>
                    </div>
                    <button onClick={openAdd} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg flex items-center gap-2">
                        <FontAwesomeIcon icon={faPlus}/> Tambah Project
                    </button>
                </div>

                {/* SEARCH BAR */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex items-center gap-3">
                    <FontAwesomeIcon icon={faSearch} className="text-gray-400"/>
                    <input 
                        type="text" 
                        placeholder="Cari nama atau kode project..." 
                        className="w-full outline-none font-medium text-gray-700"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* TABLE LIST */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold border-b border-gray-100">
                            <tr>
                                <th className="p-5">Kode Project</th>
                                <th className="p-5">Nama Project</th>
                                <th className="p-5">Deskripsi</th>
                                <th className="p-5">Status</th>
                                <th className="p-5 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-400">Memuat data...</td></tr>
                            ) : filteredProjects.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-400">Tidak ada data project.</td></tr>
                            ) : (
                                filteredProjects.map(p => (
                                    <tr key={p.id} className="hover:bg-gray-50 transition">
                                        <td className="p-5 font-mono font-bold text-indigo-700">{p.project_code}</td>
                                        <td className="p-5 font-bold text-gray-800">{p.project_name}</td>
                                        <td className="p-5 text-sm text-gray-500">{p.description || "-"}</td>
                                        <td className="p-5">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${p.status === 'ACTIVE' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="p-5 text-center">
                                            <div className="flex justify-center gap-2">
                                                <button onClick={() => openEdit(p)} className="w-8 h-8 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 flex items-center justify-center transition">
                                                    <FontAwesomeIcon icon={faEdit}/>
                                                </button>
                                                <button onClick={() => handleDelete(p.id)} className="w-8 h-8 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 flex items-center justify-center transition">
                                                    <FontAwesomeIcon icon={faTrash}/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* MODAL FORM */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
                        <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-2xl">
                            <h3 className="font-bold text-xl mb-6 text-gray-800 border-b border-gray-100 pb-3">
                                {isEdit ? 'Edit Data Project' : 'Tambah Project Baru'}
                            </h3>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kode Pembebanan</label>
                                    <input required type="text" className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-mono font-bold" 
                                        placeholder="Ex: PRJ-2025-001" 
                                        value={formData.project_code} 
                                        onChange={e => setFormData({...formData, project_code: e.target.value})} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nama Project</label>
                                    <input required type="text" className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold" 
                                        placeholder="Ex: Revitalisasi Site A" 
                                        value={formData.project_name} 
                                        onChange={e => setFormData({...formData, project_name: e.target.value})} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Deskripsi (Opsional)</label>
                                    <textarea className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 resize-none h-24 text-sm" 
                                        value={formData.description} 
                                        onChange={e => setFormData({...formData, description: e.target.value})}
                                    ></textarea>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status Project</label>
                                    <select className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 bg-white" 
                                        value={formData.status} 
                                        onChange={e => setFormData({...formData, status: e.target.value})}
                                    >
                                        <option value="ACTIVE">ACTIVE (Bisa Dipilih)</option>
                                        <option value="CLOSED">CLOSED (Arsip)</option>
                                    </select>
                                </div>
                                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                                    <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-500 font-bold hover:bg-gray-100 rounded-lg">Batal</button>
                                    <button type="submit" className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 shadow-lg">Simpan</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};
export default Projects;